"use client";

import { useMemo } from "react";

interface Props {
  title: string;
  visualCue: string;
  points: string[];
}

type Diagram =
  | "photosynthesis"
  | "water-cycle"
  | "circuit"
  | "solar-system"
  | "cell"
  | "magnet"
  | "sound-wave"
  | "light"
  | "food-chain"
  | "force"
  | "atom"
  | "generic";

function detectDiagram(title: string, cue: string): Diagram {
  const text = `${title} ${cue}`.toLowerCase();
  if (/photosynthesis|plant|sunlight|chlorophyll|leaf/.test(text)) return "photosynthesis";
  if (/water.?cycle|evaporation|condensation|precipitation|rain|cloud/.test(text)) return "water-cycle";
  if (/circuit|battery|bulb|current|electricity|voltage/.test(text)) return "circuit";
  if (/solar.?system|planet|earth|sun|orbit|moon/.test(text)) return "solar-system";
  if (/cell|mitochondria|nucleus|membrane|organelle/.test(text)) return "cell";
  if (/magnet|magnetic|north.?pole|south.?pole|attract|repel/.test(text)) return "magnet";
  if (/sound|wave|frequency|amplitude|vibration/.test(text)) return "sound-wave";
  if (/light|mirror|lens|reflection|refraction|prism|ray/.test(text)) return "light";
  if (/food.?chain|food.?web|ecosystem|predator|prey/.test(text)) return "food-chain";
  if (/force|motion|friction|gravity|push|pull/.test(text)) return "force";
  if (/atom|electron|proton|neutron|nucleus|molecule/.test(text)) return "atom";
  return "generic";
}

function PhotoSynthesisDiagram() {
  return (
    <svg viewBox="0 0 400 300" className="w-full h-full">
      {/* Sun */}
      <g className="animate-pulse">
        <circle cx="320" cy="50" r="30" fill="#FBBF24" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <line key={a} x1={320 + 30 * Math.cos(a * Math.PI / 180)}
            y1={50 + 30 * Math.sin(a * Math.PI / 180)}
            x2={320 + 42 * Math.cos(a * Math.PI / 180)}
            y2={50 + 42 * Math.sin(a * Math.PI / 180)}
            stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
        ))}
      </g>
      {/* Sun rays */}
      {[0.2, 0.4, 0.6, 0.8].map((t, i) => (
        <line key={i} x1="280" y1="80" x2="200" y2="160"
          stroke="#FBBF24" strokeOpacity={0.3 - i * 0.05} strokeWidth="2"
          strokeDasharray="4 4" className="animate-pulse" style={{ animationDelay: `${i * 0.3}s` }} />
      ))}
      {/* Cloud */}
      <g>
        <ellipse cx="100" cy="50" rx="40" ry="20" fill="rgba(255,255,255,0.3)" />
        <ellipse cx="130" cy="45" rx="30" ry="18" fill="rgba(255,255,255,0.25)" />
        <ellipse cx="70" cy="48" rx="25" ry="15" fill="rgba(255,255,255,0.25)" />
      </g>
      {/* CO2 arrow */}
      <text x="50" y="90" fill="rgba(255,255,255,0.5)" fontSize="11">CO₂</text>
      <path d="M80 80 Q120 100 150 140" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"
        strokeDasharray="4 3" markerEnd="url(#arrowhead)" />
      {/* Plant */}
      <g>
        <rect x="180" y="200" width="12" height="60" rx="3" fill="#5B8C3E" />
        <ellipse cx="186" cy="170" rx="35" ry="20" fill="#4CAF50" opacity="0.8" />
        <ellipse cx="160" cy="180" rx="25" ry="15" fill="#66BB6A" opacity="0.7" />
        <ellipse cx="210" cy="175" rx="22" ry="14" fill="#43A047" opacity="0.7" />
        <ellipse cx="175" cy="155" rx="20" ry="12" fill="#81C784" opacity="0.6" />
      </g>
      {/* O2 arrow */}
      <text x="220" y="130" fill="rgba(255,255,255,0.5)" fontSize="11">O₂</text>
      <path d="M210 150 Q240 120 260 100" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"
        strokeDasharray="4 3" markerEnd="url(#arrowhead)" />
      {/* Water */}
      <g>
        <ellipse cx="186" cy="265" rx="50" ry="8" fill="rgba(59,130,246,0.3)" />
        <text x="135" y="290" fill="rgba(255,255,255,0.4)" fontSize="10">H₂O</text>
      </g>
      {/* Labels */}
      <text x="186" y="145" textAnchor="middle" fill="#4CAF50" fontSize="11" fontWeight="bold">Photosynthesis</text>
      <text x="186" y="280" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="9">Sunlight + CO₂ + H₂O → Glucose + O₂</text>
      <defs>
        <marker id="arrowhead" markerWidth="6" markerHeight="4" refX="6" refY="2" orient="auto">
          <polygon points="0 0, 6 2, 0 4" fill="rgba(255,255,255,0.3)" />
        </marker>
      </defs>
    </svg>
  );
}

function WaterCycleDiagram() {
  return (
    <svg viewBox="0 0 400 300" className="w-full h-full">
      {/* Sun */}
      <circle cx="340" cy="30" r="22" fill="#FBBF24" className="animate-pulse" />
      {/* Ocean */}
      <rect x="20" y="220" width="360" height="60" rx="4" fill="rgba(59,130,246,0.25)" />
      <path d="M20 230 Q60 220 100 230 Q140 240 180 230 Q220 220 260 230 Q300 240 340 230 Q360 225 380 230"
        fill="none" stroke="rgba(59,130,246,0.4)" strokeWidth="1.5">
        <animate attributeName="d" dur="3s" repeatCount="indefinite"
          values="M20 230 Q60 220 100 230 Q140 240 180 230 Q220 220 260 230 Q300 240 340 230 Q360 225 380 230;
                  M20 235 Q60 225 100 235 Q140 245 180 235 Q220 225 260 235 Q300 245 340 235 Q360 230 380 235;
                  M20 230 Q60 220 100 230 Q140 240 180 230 Q220 220 260 230 Q300 240 340 230 Q360 225 380 230" />
      </path>
      {/* Evaporation arrows */}
      <text x="100" y="215" fill="rgba(255,255,255,0.35)" fontSize="9">Evaporation</text>
      <path d="M80 210 Q90 180 100 150" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5"
        strokeDasharray="4 3" markerEnd="url(#arrowhead2)" />
      <path d="M120 210 Q130 185 140 160" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5"
        strokeDasharray="4 3" />
      {/* Clouds */}
      <g>
        <ellipse cx="100" cy="100" rx="50" ry="22" fill="rgba(255,255,255,0.2)" />
        <ellipse cx="140" cy="95" rx="35" ry="18" fill="rgba(255,255,255,0.18)" />
        <ellipse cx="260" cy="110" rx="45" ry="20" fill="rgba(255,255,255,0.2)" />
        <ellipse cx="300" cy="105" rx="30" ry="16" fill="rgba(255,255,255,0.18)" />
      </g>
      {/* Condensation label */}
      <text x="200" y="80" textAnchor="middle" fill="rgba(255,255,255,0.35)" fontSize="9">Condensation</text>
      {/* Rain drops */}
      {[180, 200, 220, 250, 270, 290].map((x, i) => (
        <line key={i} x1={x} y1={130} x2={x - 5} y2={155}
          stroke="rgba(96,165,250,0.4)" strokeWidth="2" strokeLinecap="round">
          <animate attributeName="y1" dur={`${0.8 + i * 0.1}s`} repeatCount="indefinite"
            values="130;160;130" />
          <animate attributeName="y2" dur={`${0.8 + i * 0.1}s`} repeatCount="indefinite"
            values="155;185;155" />
          <animate attributeName="opacity" dur={`${0.8 + i * 0.1}s`} repeatCount="indefinite"
            values="0.4;0;0.4" />
        </line>
      ))}
      {/* Precipitation label */}
      <text x="230" y="120" fill="rgba(255,255,255,0.35)" fontSize="9">Precipitation</text>
      {/* Mountain */}
      <polygon points="50,220 130,150 210,220" fill="rgba(34,197,94,0.2)" stroke="rgba(34,197,94,0.3)" strokeWidth="1" />
      {/* Runoff arrows */}
      <text x="280" y="215" fill="rgba(255,255,255,0.35)" fontSize="9">Runoff</text>
      <path d="M300 200 Q320 210 340 220" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5"
        strokeDasharray="3 3" />
      {/* Collection label */}
      <text x="320" y="260" fill="rgba(255,255,255,0.35)" fontSize="9">Collection</text>
      <defs>
        <marker id="arrowhead2" markerWidth="6" markerHeight="4" refX="6" refY="2" orient="auto">
          <polygon points="0 0, 6 2, 0 4" fill="rgba(255,255,255,0.25)" />
        </marker>
      </defs>
    </svg>
  );
}

function CircuitDiagram() {
  return (
    <svg viewBox="0 0 400 300" className="w-full h-full">
      {/* Battery */}
      <rect x="50" y="130" width="50" height="30" rx="3" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.3)" />
      <text x="75" y="149" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="8">9V</text>
      <line x1="65" y1="130" x2="65" y2="120" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
      <line x1="85" y1="130" x2="85" y2="120" stroke="rgba(255,255,255,0.5)" strokeWidth="4" />
      <text x="55" y="118" fill="rgba(255,255,255,0.3)" fontSize="8">+</text>
      <text x="82" y="118" fill="rgba(255,255,255,0.3)" fontSize="8">−</text>

      {/* Wires */}
      <line x1="100" y1="145" x2="200" y2="145" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
      <line x1="200" y1="145" x2="200" y2="100" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
      <line x1="200" y1="100" x2="300" y2="100" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
      <line x1="300" y1="100" x2="300" y2="145" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
      <line x1="300" y1="145" x2="100" y2="145" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
      {/* Actually no, proper circuit layout */}
      {/* Switch */}
      <g transform="translate(180, 145)">
        <circle cx="0" cy="0" r="8" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.3)" />
        <line x1="-4" y1="-4" x2="4" y2="4" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
      </g>
      {/* Bulb */}
      <g transform="translate(250, 100)">
        <circle cx="0" cy="0" r="15" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.3)" />
        <circle cx="0" cy="0" r="8" fill="#FBBF24" opacity="0.6">
          <animate attributeName="opacity" dur="1.5s" repeatCount="indefinite"
            values="0.3;0.8;0.3" />
        </circle>
        <text y="3" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="7">💡</text>
      </g>
      {/* Ammeter */}
      <rect x="130" y="155" width="30" height="18" rx="3" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.2)" />
      <text x="145" y="166" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="7">A</text>

      {/* Current flow animation */}
      <circle cx="0" cy="0" r="3" fill="#60A5FA" opacity="0.6">
        <animateMotion dur="3s" repeatCount="indefinite"
          path="M145,145 L145,160 L175,160 L175,145" />
      </circle>
      <circle cx="0" cy="0" r="3" fill="#60A5FA" opacity="0.6">
        <animateMotion dur="3s" repeatCount="indefinite" begin="0.5s"
          path="M190,145 L190,115 L250,115" />
      </circle>
      <circle cx="0" cy="0" r="3" fill="#60A5FA" opacity="0.6">
        <animateMotion dur="3s" repeatCount="indefinite" begin="1.5s"
          path="M270,100 L310,100 L310,145 L230,145" />
      </circle>

      {/* Labels */}
      <text x="75" y="180" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="9">Battery</text>
      <text x="250" y="80" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="9">Bulb</text>
      <text x="185" y="185" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="9">Switch</text>
    </svg>
  );
}

function SolarSystemDiagram() {
  return (
    <svg viewBox="0 0 400 300" className="w-full h-full">
      {/* Sun */}
      <circle cx="200" cy="150" r="25" fill="#FBBF24" className="animate-pulse" />
      <circle cx="200" cy="150" r="35" fill="#FBBF24" opacity="0.15" />
      <circle cx="200" cy="150" r="45" fill="#FBBF24" opacity="0.08" />

      {/* Orbits */}
      {[60, 85, 110, 135].map((r, i) => (
        <circle key={i} cx="200" cy="150" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1"
          strokeDasharray="3 3" />
      ))}

      {/* Planets */}
      <g>
        <circle cx="0" cy="0" r="5" fill="#94A3B8">
          <animateMotion dur="3s" repeatCount="indefinite" path="M200,150 m-60,0 a60,60 0 1,1 120,0 a60,60 0 1,1 -120,0" />
        </circle>
      </g>
      <g>
        <circle cx="0" cy="0" r="7" fill="#F97316">
          <animateMotion dur="4.5s" repeatCount="indefinite" path="M200,150 m-85,0 a85,85 0 1,1 170,0 a85,85 0 1,1 -170,0" />
        </circle>
      </g>
      <g>
        <circle cx="0" cy="0" r="8" fill="#3B82F6">
          <animateMotion dur="6s" repeatCount="indefinite" path="M200,150 m-110,0 a110,110 0 1,1 220,0 a110,110 0 1,1 -220,0" />
        </circle>
      </g>
      <g>
        <circle cx="0" cy="0" r="6" fill="#EF4444">
          <animateMotion dur="8s" repeatCount="indefinite" path="M200,150 m-135,0 a135,135 0 1,1 270,0 a135,135 0 1,1 -270,0" />
        </circle>
      </g>

      {/* Labels */}
      <text x="200" y="100" textAnchor="middle" fill="#FBBF24" fontSize="10" fontWeight="bold">Solar System</text>
      <text x="130" y="105" fill="rgba(255,255,255,0.2)" fontSize="7">Mercury</text>
      <text x="105" y="80" fill="rgba(255,255,255,0.2)" fontSize="7">Venus</text>
      <text x="85" y="55" fill="rgba(255,255,255,0.2)" fontSize="7">Earth</text>
      <text x="60" y="65" fill="rgba(255,255,255,0.2)" fontSize="7">Mars</text>
    </svg>
  );
}

function GenericDiagram({ title, points }: { title: string; points: string[] }) {
  const colors = ["#00d4aa", "#7c3aed", "#FBBF24", "#60A5FA", "#F97316", "#EF4444"];
  return (
    <svg viewBox="0 0 400 300" className="w-full h-full">
      {/* Title */}
      <text x="200" y="35" textAnchor="middle" fill="rgba(255,255,255,0.7)" fontSize="14" fontWeight="bold">
        {title}
      </text>
      {/* Points as cards */}
      {points.slice(0, 5).map((pt, i) => {
        const cols = Math.min(points.length, 3);
        const x = 30 + (i % cols) * 130;
        const y = 70 + Math.floor(i / cols) * 80;
        const col = colors[i % colors.length];
        return (
          <g key={i}>
            <rect x={x} y={y} width="115" height="55" rx="8"
              fill={col} fillOpacity="0.08" stroke={col} strokeWidth="1" strokeOpacity="0.3" />
            <circle cx={x + 15} cy={y + 15} r="10" fill={col} opacity="0.4">
              <animate attributeName="r" dur="2s" repeatCount="indefinite"
                values="10;13;10" begin={`${i * 0.3}s`} />
            </circle>
            <text x={x + 12} y={y + 30} fill="rgba(255,255,255,0.5)" fontSize="8">
              {i + 1}.
            </text>
            <foreignObject x={x + 28} y={y + 8} width="80" height="42">
              <div className="text-white/60 text-[10px] leading-tight" style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                {pt}
              </div>
            </foreignObject>
            {/* Connection lines */}
            {i < points.slice(0, 5).length - 1 && (
              <line x1={x + 115} y1={y + 28} x2={x + 130} y2={y + 55 + (Math.floor(i / cols) < Math.floor((i + 1) / cols) ? 0 : -55)}
                stroke={col} strokeWidth="1" strokeOpacity="0.2" strokeDasharray="3 3">
                <animate attributeName="strokeOpacity" dur="2s" repeatCount="indefinite"
                  values="0.2;0.5;0.2" />
              </line>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function MagnetDiagram() {
  return (
    <svg viewBox="0 0 400 300" className="w-full h-full">
      {/* Magnet body */}
      <rect x="120" y="110" width="160" height="60" rx="8" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.3)" />
      {/* N pole */}
      <rect x="120" y="110" width="80" height="60" rx="8" fill="rgba(239,68,68,0.2)" stroke="rgba(239,68,68,0.4)" />
      <text x="160" y="145" textAnchor="middle" fill="#EF4444" fontSize="16" fontWeight="bold">N</text>
      {/* S pole */}
      <rect x="200" y="110" width="80" height="60" rx="8" fill="rgba(59,130,246,0.2)" stroke="rgba(59,130,246,0.4)" />
      <text x="240" y="145" textAnchor="middle" fill="#3B82F6" fontSize="16" fontWeight="bold">S</text>

      {/* Field lines */}
      {[
        { d: "M120 80 Q80 60 80 110 Q80 160 120 140", color: "#EF4444" },
        { d: "M120 70 Q60 50 60 110 Q60 170 120 150", color: "#EF4444" },
        { d: "M280 80 Q320 60 320 110 Q320 160 280 140", color: "#3B82F6" },
        { d: "M280 70 Q340 50 340 110 Q340 170 280 150", color: "#3B82F6" },
      ].map((line, i) => (
        <path key={i} d={line.d} fill="none" stroke={line.color} strokeWidth="1.5" strokeOpacity="0.3"
          strokeDasharray="5 4">
          <animate attributeName="strokeOpacity" dur="2s" repeatCount="indefinite"
            values="0.3;0.6;0.3" begin={`${i * 0.3}s`} />
        </path>
      ))}

      {/* Iron filings */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        const r = 100 + Math.random() * 30;
        const cx = 200 + r * Math.cos(angle);
        const cy = 140 + r * Math.sin(angle) * 0.5;
        return (
          <line key={i} x1={cx} y1={cy} x2={cx + 4 * Math.cos(angle)} y2={cy + 4 * Math.sin(angle)}
            stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
        );
      })}

      {/* Labels */}
      <text x="200" y="195" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="9">
        Opposite poles attract, same poles repel
      </text>
    </svg>
  );
}

function SoundWaveDiagram() {
  return (
    <svg viewBox="0 0 400 300" className="w-full h-full">
      {/* Speaker */}
      <rect x="30" y="120" width="50" height="50" rx="5" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.3)" />
      <polygon points="55,130 75,120 75,170 55,160" fill="rgba(255,255,255,0.15)" />
      {/* Sound waves */}
      {[
        { r: 30, op: 0.4 }, { r: 60, op: 0.3 }, { r: 90, op: 0.2 },
        { r: 120, op: 0.15 }, { r: 150, op: 0.1 },
      ].map((wave, i) => (
        <g key={i}>
          <path d={`M${80 + wave.r} 145 Q${80 + wave.r + 15} 115 ${80 + wave.r} 85`}
            fill="none" stroke="rgba(96,165,250,0.4)" strokeWidth="2" strokeOpacity={wave.op}>
            <animate attributeName="d" dur={`${1.5 + i * 0.3}s`} repeatCount="indefinite"
              values={`
                M${80 + wave.r} 145 Q${80 + wave.r + 15} 115 ${80 + wave.r} 85;
                M${80 + wave.r} 145 Q${80 + wave.r + 25} 110 ${80 + wave.r + 10} 80;
                M${80 + wave.r} 145 Q${80 + wave.r + 15} 115 ${80 + wave.r} 85
              `} />
          </path>
          <path d={`M${80 + wave.r} 145 Q${80 + wave.r + 15} 175 ${80 + wave.r} 205`}
            fill="none" stroke="rgba(96,165,250,0.4)" strokeWidth="2" strokeOpacity={wave.op}>
            <animate attributeName="d" dur={`${1.5 + i * 0.3}s`} repeatCount="indefinite"
              values={`
                M${80 + wave.r} 145 Q${80 + wave.r + 15} 175 ${80 + wave.r} 205;
                M${80 + wave.r} 145 Q${80 + wave.r + 25} 180 ${80 + wave.r + 10} 210;
                M${80 + wave.r} 145 Q${80 + wave.r + 15} 175 ${80 + wave.r} 205
              `} />
          </path>
        </g>
      ))}
      {/* Labels */}
      <text x="200" y="45" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="10">Sound Waves</text>
      <text x="200" y="60" textAnchor="middle" fill="rgba(255,255,255,0.2)" fontSize="8">Frequency → Pitch | Amplitude → Loudness</text>
      {/* Amplitude label */}
      <line x1="80" y1="85" x2="80" y2="205" stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="2 2" />
      <text x="65" y="150" fill="rgba(255,255,255,0.2)" fontSize="7" transform="rotate(-90, 65, 150)">
        Amplitude
      </text>
    </svg>
  );
}

function getDiagram(title: string, visualCue: string, points: string[]) {
  const type = detectDiagram(title, visualCue);

  switch (type) {
    case "photosynthesis": return <PhotoSynthesisDiagram />;
    case "water-cycle": return <WaterCycleDiagram />;
    case "circuit": return <CircuitDiagram />;
    case "solar-system": return <SolarSystemDiagram />;
    case "magnet": return <MagnetDiagram />;
    case "sound-wave": return <SoundWaveDiagram />;
    default: return <GenericDiagram title={title} points={points} />;
  }
}

export function VisualRenderer({ title, visualCue, points }: Props) {
  const diagram = useMemo(
    () => getDiagram(title, visualCue, points),
    [title, visualCue, points],
  );

  return (
    <div className="w-full h-full flex items-center justify-center p-4">
      {diagram}
    </div>
  );
}
