import Link from "next/link";

// The home page centerpiece: a wrestling mat seen from above.
// Each weight class sits on the red circle and opens that weight's state champions.
export default function MatDial({ weights }: { weights: number[] }) {
  const cx = 270, cy = 270, ring = 206;
  return (
    <svg className="dial" viewBox="0 0 540 540" role="group" aria-label="Pick a weight class to see its state champions">
      <circle cx={cx} cy={cy} r="262" fill="#3a1556" />
      <g className="dial-ring">
        <circle cx={cx} cy={cy} r={ring} fill="none" stroke="#c8102e" strokeWidth="52" />
        {weights.map((w, i) => {
          const a = ((i + 0.5) / weights.length) * Math.PI * 2 - Math.PI / 2;
          const x1 = cx + (ring - 26) * Math.cos(a), y1 = cy + (ring - 26) * Math.sin(a);
          const x2 = cx + (ring + 26) * Math.cos(a), y2 = cy + (ring + 26) * Math.sin(a);
          return <line key={"t" + w} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3a1556" strokeWidth="3" />;
        })}
        {weights.map((w, i) => {
          const a = (i / weights.length) * Math.PI * 2 - Math.PI / 2;
          const x = cx + ring * Math.cos(a), y = cy + ring * Math.sin(a);
          return (
            <Link key={w} href={`/champions?weight=${w}`} aria-label={`${w} pound state champions`} className="dial-wt">
              <circle cx={x} cy={y} r="27" fill="transparent" />
              <text x={x} y={y + 9} textAnchor="middle">{w}</text>
            </Link>
          );
        })}
      </g>
      <circle cx={cx} cy={cy} r="180" fill="#5a2680" />
      <circle cx={cx} cy={cy} r="122" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="3" />
      <circle cx={cx} cy={cy} r="38" fill="none" stroke="#fff" strokeWidth="3" />
      <rect x={cx - 24} y={cy - 14} width="48" height="6" fill="#f2b705" />
      <rect x={cx - 24} y={cy + 8} width="48" height="6" fill="#ffffff" />
      <text x={cx} y={cy - 64} textAnchor="middle" fill="#e9dff1" style={{ font: "600 17px Barlow, sans-serif" }}>Tap a weight</text>
      <text x={cx} y={cy + 80} textAnchor="middle" fill="#fff" style={{ font: "800 34px 'Barlow Condensed', sans-serif", letterSpacing: "-.5px" }}>100–235</text>
      <text x={cx} y={cy + 102} textAnchor="middle" fill="#cbb9da" style={{ font: "500 15px Barlow, sans-serif" }}>14 weight classes</text>
    </svg>
  );
}
