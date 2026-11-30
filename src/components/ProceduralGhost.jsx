import './ProceduralGhost.css';

/**
 * ProceduralGhost
 * An original procedural vector ghost figure rendered via SVG with:
 * - Flowing, tattered Victorian mourning/spectral gown
 * - Parted long dark hair cascading over shoulders and gown
 * - Shrouded, shadowed face with hollow sunken eyes and eerie highlights
 * - Procedural spectral mist, shadow gradients, and layered drapery
 *
 * Visual movement is powered by CSS 3D perspective transforms,
 * unnatural body floating sway, and atmospheric radial shadow pulses.
 */
export function ProceduralGhost() {
  return (
    <div className="procedural-ghost-arena" aria-hidden="true">
      <div className="procedural-ghost-aura" />
      <div className="procedural-ghost-ground-shadow" />

      <div className="procedural-ghost-viewport">
        <div className="procedural-ghost-sway">
          <div className="procedural-ghost-jitter">
            <div className="procedural-ghost-approach">
              <svg
                viewBox="0 0 600 800"
                className="procedural-ghost-svg"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  {/* Atmospheric Ethereal Mist Gradient */}
                  <radialGradient id="mistGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#1a1418" stopOpacity="0.85" />
                    <stop offset="45%" stopColor="#0d0a0c" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                  </radialGradient>

                  {/* Flowing Gown Dark Velvet Shading */}
                  <linearGradient id="gownFoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#252123" />
                    <stop offset="25%" stopColor="#121012" />
                    <stop offset="55%" stopColor="#080708" />
                    <stop offset="85%" stopColor="#141113" />
                    <stop offset="100%" stopColor="#050405" />
                  </linearGradient>

                  {/* Old Tattered Gown Base */}
                  <linearGradient id="gownBaseGrad" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#1e1a1c" />
                    <stop offset="40%" stopColor="#120f11" />
                    <stop offset="75%" stopColor="#090809" />
                    <stop offset="100%" stopColor="#020202" />
                  </linearGradient>

                  {/* Shrouded Face Skin Gradient */}
                  <radialGradient id="faceGrad" cx="48%" cy="46%" r="52%">
                    <stop offset="0%" stopColor="#9a918a" />
                    <stop offset="35%" stopColor="#625a55" />
                    <stop offset="70%" stopColor="#2b2624" />
                    <stop offset="100%" stopColor="#0e0c0b" />
                  </radialGradient>

                  {/* Hollow Eye Gradient */}
                  <radialGradient id="eyeHollowGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#040303" />
                    <stop offset="75%" stopColor="#100d0e" />
                    <stop offset="100%" stopColor="#221c1e" />
                  </radialGradient>

                  {/* Hair Strand Gradient */}
                  <linearGradient id="hairGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#181516" />
                    <stop offset="30%" stopColor="#0b090a" />
                    <stop offset="70%" stopColor="#050405" />
                    <stop offset="100%" stopColor="#020102" />
                  </linearGradient>

                  {/* Hair Highlight Gradient */}
                  <linearGradient id="hairSheenGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#0b090a" />
                    <stop offset="50%" stopColor="#262123" />
                    <stop offset="100%" stopColor="#080708" />
                  </linearGradient>

                  {/* Edge Softening Glow Filter */}
                  <filter id="ghostHaze" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* 1. Behind-Ghost Spectral Mist Shroud */}
                <ellipse cx="300" cy="450" rx="220" ry="290" fill="url(#mistGrad)" />

                {/* 2. Flowing Victorian Mourning Gown (Outer Cascading Drapery) */}
                <g className="procedural-ghost-gown">
                  {/* Wispy, shredded hem trails extending downward */}
                  <path
                    d="M190 620 C160 670 140 730 130 790 C170 770 210 785 245 760 C280 780 320 785 355 760 C390 780 430 770 470 790 C460 730 440 670 410 620 Z"
                    fill="url(#gownBaseGrad)"
                    opacity="0.88"
                  />

                  {/* Main Gown Body Silhouette */}
                  <path
                    d="M260 270 C240 330 200 420 180 540 C170 600 160 660 175 740 C220 730 260 740 300 735 C340 740 380 730 425 740 C440 660 430 600 420 540 C400 420 360 330 340 270 Z"
                    fill="url(#gownBaseGrad)"
                  />

                  {/* Detailed Flowing Fabric Folds (Left Pleats) */}
                  <path
                    d="M260 290 Q220 450 195 640 Q225 610 245 520 Q265 410 275 320 Z"
                    fill="url(#gownFoldGrad)"
                    opacity="0.75"
                  />
                  <path
                    d="M275 330 Q240 470 230 680 Q250 640 265 560 Q280 460 288 360 Z"
                    fill="#151214"
                    opacity="0.6"
                  />

                  {/* Detailed Flowing Fabric Folds (Right Pleats) */}
                  <path
                    d="M340 290 Q380 450 405 640 Q375 610 355 520 Q335 410 325 320 Z"
                    fill="url(#gownFoldGrad)"
                    opacity="0.75"
                  />
                  <path
                    d="M325 330 Q360 470 370 680 Q350 640 335 560 Q320 460 312 360 Z"
                    fill="#151214"
                    opacity="0.6"
                  />

                  {/* Center Deep Trough Shadow */}
                  <path
                    d="M295 320 Q285 460 290 690 Q305 690 310 690 Q315 460 305 320 Z"
                    fill="#070607"
                    opacity="0.8"
                  />

                  {/* Victorian Lace / Collar Ruffle Silhouette */}
                  <path
                    d="M268 250 C275 262 290 268 300 268 C310 268 325 262 332 250 C320 256 310 258 300 258 C290 258 280 256 268 250 Z"
                    fill="#2a2427"
                    opacity="0.7"
                  />

                  {/* Sallow, draped sleeves and ethereal pale hands hidden in shadow */}
                  <path
                    d="M245 320 C220 380 190 440 185 490 C195 490 205 470 215 440 C228 400 242 360 250 330 Z"
                    fill="#120f11"
                    opacity="0.85"
                  />
                  <path
                    d="M355 320 C380 380 410 440 415 490 C405 490 395 470 385 440 C372 400 358 360 350 330 Z"
                    fill="#120f11"
                    opacity="0.85"
                  />
                  {/* Pale hand silhouettes vanishing into fabric folds */}
                  <ellipse cx="188" cy="492" rx="7" ry="12" fill="#58514d" opacity="0.45" />
                  <ellipse cx="412" cy="492" rx="7" ry="12" fill="#58514d" opacity="0.45" />
                </g>

                {/* 3. Shadowed Ghost Face & Neck */}
                <g className="procedural-ghost-head">
                  {/* Slender Ash Neck */}
                  <path
                    d="M285 220 L282 255 C292 258 308 258 318 255 L315 220 Z"
                    fill="#2e2927"
                  />

                  {/* Shadowed Oval Face Base */}
                  <path
                    d="M300 135 C265 135 252 165 252 195 C252 230 270 250 300 252 C330 250 348 230 348 195 C348 165 335 135 300 135 Z"
                    fill="url(#faceGrad)"
                    filter="url(#ghostHaze)"
                  />

                  {/* Sunken Brow & Forehead Shadow */}
                  <path
                    d="M260 160 C280 170 320 170 340 160 C335 145 318 140 300 140 C282 140 265 145 260 160 Z"
                    fill="#151213"
                    opacity="0.75"
                  />

                  {/* Hollow Left Eye Socket */}
                  <ellipse cx="282" cy="186" rx="9.5" ry="7.5" fill="url(#eyeHollowGrad)" />
                  {/* Ghostly Left Specular Pupil Shimmer */}
                  <circle cx="281.5" cy="186" r="1.3" fill="#e8dfd8" opacity="0.68" />

                  {/* Hollow Right Eye Socket */}
                  <ellipse cx="318" cy="186" rx="9.5" ry="7.5" fill="url(#eyeHollowGrad)" />
                  {/* Ghostly Right Specular Pupil Shimmer */}
                  <circle cx="318.5" cy="186" r="1.3" fill="#e8dfd8" opacity="0.68" />

                  {/* Subtle Sunken Nose Shadow */}
                  <path
                    d="M300 182 L297 206 L303 206 Z"
                    fill="#1e191a"
                    opacity="0.65"
                  />

                  {/* Dark Shadowed Lips */}
                  <path
                    d="M291 222 C296 220 304 220 309 222 C305 225 295 225 291 222 Z"
                    fill="#120e10"
                    opacity="0.82"
                  />
                  <line x1="292" y1="222" x2="308" y2="222" stroke="#080607" strokeWidth="1" />

                  {/* Shadowed Hollow Cheeks & Jawline */}
                  <path
                    d="M262 195 C264 218 280 238 295 248 C278 240 265 225 262 195 Z"
                    fill="#151213"
                    opacity="0.55"
                  />
                  <path
                    d="M338 195 C336 218 320 238 305 248 C322 240 335 225 338 195 Z"
                    fill="#151213"
                    opacity="0.55"
                  />
                </g>

                {/* 4. Long Ragged Dark Hair Cascading Over Shoulders & Gown */}
                <g className="procedural-ghost-hair">
                  {/* Crown & Scalp Coverage */}
                  <path
                    d="M250 180 C248 140 270 120 300 120 C330 120 352 140 350 180 C345 150 330 135 300 135 C270 135 255 150 250 180 Z"
                    fill="#090809"
                  />

                  {/* Left Long Cascading Hair Layer (Deep Base) */}
                  <path
                    d="M255 160 C242 200 232 260 226 340 C220 420 215 500 220 570 C228 510 238 430 248 350 C256 280 262 215 255 160 Z"
                    fill="url(#hairGrad)"
                  />
                  {/* Left Hair Strands Framing Face */}
                  <path
                    d="M272 150 C264 185 258 230 252 285 C246 340 240 410 238 480 C244 420 252 350 260 290 C268 230 275 185 272 150 Z"
                    fill="url(#hairSheenGrad)"
                    opacity="0.85"
                  />
                  <path
                    d="M280 152 C274 180 269 215 265 255 C261 295 256 360 252 420 C256 360 264 300 270 250 C276 200 282 170 280 152 Z"
                    fill="#080708"
                  />

                  {/* Right Long Cascading Hair Layer (Deep Base) */}
                  <path
                    d="M345 160 C358 200 368 260 374 340 C380 420 385 500 380 570 C372 510 362 430 352 350 C344 280 338 215 345 160 Z"
                    fill="url(#hairGrad)"
                  />
                  {/* Right Hair Strands Framing Face */}
                  <path
                    d="M328 150 C336 185 342 230 348 285 C354 340 360 410 362 480 C356 420 348 350 340 290 C332 230 325 185 328 150 Z"
                    fill="url(#hairSheenGrad)"
                    opacity="0.85"
                  />
                  <path
                    d="M320 152 C326 180 331 215 335 255 C339 295 344 360 348 420 C344 360 336 300 330 250 C324 200 318 170 320 152 Z"
                    fill="#080708"
                  />

                  {/* Wispy Hair Fringe Stray Strands Over Forehead */}
                  <path
                    d="M278 140 Q286 165 284 175 Q288 160 284 140 Z"
                    fill="#0e0c0d"
                    opacity="0.7"
                  />
                  <path
                    d="M322 140 Q314 165 316 175 Q312 160 316 140 Z"
                    fill="#0e0c0d"
                    opacity="0.7"
                  />
                  <path
                    d="M298 136 Q295 158 296 168 Q299 154 302 136 Z"
                    fill="#0a0809"
                    opacity="0.8"
                  />
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
