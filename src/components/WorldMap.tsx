// Minimal stylized world-map background. Pure SVG so it works in SSR with no
// external map SDK or API keys. Used by SaferTrips flight & shipment tracking.
import { project, lerp, bearing, type LatLng } from "@/lib/geo";

const W = 1000;
const H = 500;

type Props = {
  origin: LatLng;
  destination: LatLng;
  progress: number; // 0..1
  marker: "plane" | "box";
  originLabel?: string;
  destinationLabel?: string;
};

export function WorldMap({ origin, destination, progress, marker, originLabel, destinationLabel }: Props) {
  const o = project(origin, W, H);
  const d = project(destination, W, H);
  const here = lerp(origin, destination, Math.max(0, Math.min(1, progress)));
  const p = project(here, W, H);
  const angle = bearing(origin, destination);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-border bg-[#0a1628]">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full h-auto" aria-hidden="true">
        {/* Soft graticule */}
        <defs>
          <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(125,211,252,0.06)" strokeWidth="1" />
          </pattern>
          <linearGradient id="route" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#7dd3fc" />
            <stop offset="1" stopColor="#fbbf24" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#grid)" />

        {/* Stylized continent silhouettes (very rough — purely decorative) */}
        <g fill="rgba(125,211,252,0.10)" stroke="rgba(125,211,252,0.18)" strokeWidth="1">
          {/* N America */}
          <path d="M120,90 L260,80 L320,140 L300,210 L240,260 L170,250 L130,200 Z" />
          {/* S America */}
          <path d="M270,280 L320,270 L330,360 L290,440 L260,440 L255,360 Z" />
          {/* Europe */}
          <path d="M470,90 L560,90 L580,140 L530,170 L470,160 Z" />
          {/* Africa */}
          <path d="M490,180 L580,180 L600,260 L560,360 L510,360 L480,260 Z" />
          {/* Asia */}
          <path d="M590,80 L820,90 L860,180 L780,230 L660,210 L590,160 Z" />
          {/* India */}
          <path d="M700,210 L750,210 L735,280 L715,280 Z" />
          {/* SE Asia / Indonesia */}
          <path d="M790,250 L870,260 L855,300 L800,295 Z" />
          {/* Australia */}
          <path d="M820,340 L920,340 L920,400 L820,400 Z" />
        </g>

        {/* Route line */}
        <line
          x1={o.x} y1={o.y} x2={d.x} y2={d.y}
          stroke="url(#route)" strokeWidth="2" strokeDasharray="6 5" opacity="0.8"
        />

        {/* Endpoints */}
        <circle cx={o.x} cy={o.y} r="5" fill="#7dd3fc" />
        <circle cx={d.x} cy={d.y} r="5" fill="#fbbf24" />

        {originLabel && (
          <text x={o.x + 8} y={o.y - 8} fill="#cbd5e1" fontSize="11">{originLabel}</text>
        )}
        {destinationLabel && (
          <text x={d.x + 8} y={d.y - 8} fill="#fbbf24" fontSize="11">{destinationLabel}</text>
        )}

        {/* Moving marker */}
        <g transform={`translate(${p.x}, ${p.y})`}>
          <circle r="14" fill="rgba(251,191,36,0.18)">
            <animate attributeName="r" values="14;22;14" dur="2.2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.5;0;0.5" dur="2.2s" repeatCount="indefinite" />
          </circle>
          <g
            transform={marker === "plane" ? `rotate(${angle - 90})` : ""}
            style={{ fontSize: 22 }}
          >
            <text textAnchor="middle" dominantBaseline="central" fontSize="22">
              {marker === "plane" ? "✈️" : "📦"}
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}
