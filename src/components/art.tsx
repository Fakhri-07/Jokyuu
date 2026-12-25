/** Ilustrasi khas Jokyuu: kucing begadang dan alat tulis dari kaca ungu. Semuanya dekoratif. */

export function SleepyCat({ className }: { className?: string }) {
  const ink = "#24113c";
  return (
    <svg viewBox="0 0 520 400" className={className} aria-hidden fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* kursi */}
      <path d="M62 352V262c0-34 24-58 58-58h70v148Z" fill="#5e3a8c" stroke={ink} strokeWidth="7" />
      {/* badan */}
      <path d="M96 356c0-62 40-104 116-104s120 42 120 104Z" fill="#efe4ea" stroke={ink} strokeWidth="7" />
      {/* kepala */}
      <path
        d="M92 178c0-20 5-39 14-55-3-27-1-55 8-78 3-8 12-10 19-5 18 12 34 27 46 43 23-6 48-6 71 0 12-16 28-31 46-43 7-5 16-3 19 5 9 23 11 51 8 78 9 16 14 35 14 55 0 62-54 100-122 100S92 240 92 178Z"
        fill="#fbf4ee" stroke={ink} strokeWidth="7"
      />
      <path d="M127 68c10 8 19 17 27 27-11 6-21 14-29 23-2-17-1-34 2-50ZM302 68c-10 8-19 17-27 27 11 6 21 14 29 23 2-17 1-34-2-50Z" fill="#ffb3c1" />
      <g stroke="#a893c0" strokeWidth="13">
        <path d="M214 86v36M188 92l5 25M240 92l-5 25" />
        <path d="M100 190l22 3M102 214l20-3M328 190l-22 3M326 214l-20-3" strokeWidth="10" />
      </g>
      {/* mata setengah terpejam */}
      <g className="animate-blink" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
        <path d="M147 174h40c0 14-8 23-20 23s-20-9-20-23ZM243 174h40c0 14-8 23-20 23s-20-9-20-23Z" fill={ink} />
        <path d="M141 174h52M237 174h52" stroke={ink} strokeWidth="7" />
        <circle cx="175" cy="182" r="4" fill="#fbf4ee" /><circle cx="271" cy="182" r="4" fill="#fbf4ee" />
      </g>
      <ellipse cx="138" cy="218" rx="19" ry="11" fill="#ffb3c1" opacity=".75" />
      <ellipse cx="292" cy="218" rx="19" ry="11" fill="#ffb3c1" opacity=".75" />
      <path d="M208 206h14l-7 8Z" fill={ink} stroke={ink} strokeWidth="4" />
      <path d="M215 214v6m0 0c-3 7-10 9-16 6m16-6c3 7 10 9 16 6" stroke={ink} strokeWidth="5" />
      {/* meja */}
      <path d="M20 354h480" stroke="#cdb2f0" strokeWidth="9" />
      {/* laptop */}
      <path d="M262 346 292 226c2-8 8-12 16-12h140c10 0 16 8 13 18l-28 114Z" fill="#8f6cc0" stroke={ink} strokeWidth="7" />
      <path d="M206 346h232c0 8-5 12-13 12H222c-10 0-16-4-16-12Z" fill="#6d4a9c" stroke={ink} strokeWidth="7" />
      <path d="M344 300c-4-9-3-22 1-34l13 9c6-2 13-2 19 0l15-9c1 12 0 25-6 34-10 11-33 11-42 0Z" fill="#cdb2f0" />
      <path d="M357 287h1M377 287h1" stroke={ink} strokeWidth="6" />
      {/* tangan */}
      <path d="M116 350c-6-26 8-46 34-48 27-2 50 10 58 28 5 12-2 20-14 20Z" fill="#fbf4ee" stroke={ink} strokeWidth="7" />
      <path d="M176 334v14M192 336v12" stroke={ink} strokeWidth="5" />
      {/* tanda pusing */}
      <path d="M392 120c-16-22 14-44 32-26 20 20-12 48-34 30-26-22 6-62 38-46 30 16 20 60-12 64" stroke="#cdb2f0" strokeWidth="5" />
      <path d="M46 150v32M66 138v32M28 168v26" stroke="#cdb2f0" strokeWidth="6" />
    </svg>
  );
}

function GlassDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#fff" stopOpacity=".34" />
        <stop offset=".45" stopColor="#9b74d6" stopOpacity=".2" />
        <stop offset="1" stopColor="#ffd9c7" stopOpacity=".28" />
      </linearGradient>
      <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#fff" />
        <stop offset=".3" stopColor="#b893f0" />
        <stop offset=".55" stopColor="#ffb3c1" />
        <stop offset=".75" stopColor="#ffe3b8" />
        <stop offset="1" stopColor="#a9c4ff" />
      </linearGradient>
    </defs>
  );
}

export function GlassPaper({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 290" className={className} aria-hidden fill="none" strokeLinecap="round" strokeLinejoin="round">
      <GlassDefs id="paper" />
      <path d="M44 14h112l66 66v172c0 14-10 24-24 24H44c-14 0-24-10-24-24V38c0-14 10-24 24-24Z" fill="url(#paper-fill)" stroke="url(#paper-edge)" strokeWidth="5" />
      <path d="M45 28h105M34 40v208" stroke="#fff" strokeOpacity=".55" strokeWidth="4" />
      <path d="M156 14v42c0 14 10 24 24 24h42Z" fill="#fff" fillOpacity=".28" stroke="url(#paper-edge)" strokeWidth="5" />
      <path d="M60 116h118M60 150h118M60 184h118M60 218h66" stroke="#fff" strokeOpacity=".5" strokeWidth="8" />
    </svg>
  );
}

export function GlassPen({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 90 300" className={className} aria-hidden fill="none" strokeLinecap="round" strokeLinejoin="round">
      <GlassDefs id="pen" />
      <path d="M17 36c0-14 12-24 28-24s28 10 28 24v178l-28 70-28-70Z" fill="url(#pen-fill)" stroke="url(#pen-edge)" strokeWidth="5" />
      <path d="M17 62h56M17 214h56M37 264h16" stroke="url(#pen-edge)" strokeWidth="5" />
      <path d="M31 80v116" stroke="#fff" strokeOpacity=".6" strokeWidth="5" />
    </svg>
  );
}

export function GlassClip({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 130 250" className={className} aria-hidden fill="none" strokeLinecap="round">
      <GlassDefs id="clip" />
      <path id="clip-wire" d="M94 74v108c0 40-58 40-58 0V60c0-56 78-56 78 0v128c0 66-98 66-98 0V84" stroke="url(#clip-edge)" strokeWidth="13" opacity=".85" />
      <path d="M94 74v108c0 40-58 40-58 0V60c0-56 78-56 78 0v128c0 66-98 66-98 0V84" stroke="#23123a" strokeOpacity=".55" strokeWidth="6" />
    </svg>
  );
}

/** Garis bawah coretan spidol, dari poster. */
export function Scribble({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 20" preserveAspectRatio="none" className={className} aria-hidden fill="none">
      <path d="M4 14C70 5 190 2 296 8" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}
