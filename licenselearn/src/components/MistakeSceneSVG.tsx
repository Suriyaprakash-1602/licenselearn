import React, { useState } from 'react';
import { MistakeHotspot, MistakeScene } from '../types';

interface MistakeSceneSVGProps {
  scene: MistakeScene;
  selectedId: string | null;
  onSelect: (hotspot: MistakeHotspot) => void;
}

export const MistakeSceneSVG: React.FC<MistakeSceneSVGProps> = ({ scene, selectedId, onSelect }) => {
  const [hoverId, setHoverId] = useState<string | null>(null);

  const renderArtwork = () => {
    switch (scene.sceneType) {
      case 'wrong-side-overtake':
        return (
          <g>
            {/* Sky & Grass */}
            <rect x="0" y="0" width="600" height="340" fill="#86EFAC" />
            <rect x="0" y="0" width="600" height="110" fill="#BAE6FD" />
            {/* Curved Road */}
            <path d="M0 155 Q300 95 600 175 L600 290 Q300 210 0 270 Z" fill="#334155" />
            {/* Solid centre yellow line */}
            <path d="M0 212 Q300 152 600 232" fill="none" stroke="#F5B800" strokeWidth="6" />
            {/* Truck keeping left */}
            <g transform="translate(95, 178)">
              <rect x="0" y="8" width="110" height="46" rx="6" fill="#0F766E" />
              <rect x="108" y="16" width="32" height="38" rx="6" fill="#14B8A6" />
              <rect x="122" y="21" width="14" height="14" rx="2" fill="#E0F2FE" />
              <circle cx="24" cy="54" r="9" fill="#0F172A" />
              <circle cx="96" cy="54" r="9" fill="#0F172A" />
              <circle cx="126" cy="54" r="9" fill="#0F172A" />
              <text x="55" y="36" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">TRUCK (35 km/h)</text>
            </g>
            {/* Blue car overtaking across solid line */}
            <g transform="translate(260, 128) rotate(-4)">
              <rect x="0" y="8" width="118" height="40" rx="10" fill="#2563EB" stroke="#EF4444" strokeWidth="2.5" />
              <path d="M22 10 L38 -2 L82 -2 L98 10 Z" fill="#60A5FA" />
              <circle cx="26" cy="48" r="8" fill="#0F172A" />
              <circle cx="92" cy="48" r="8" fill="#0F172A" />
              <text x="59" y="32" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">OVERTAKING!</text>
            </g>
            {/* Oncoming hazard hint */}
            <g transform="translate(520, 152) rotate(12)">
              <rect x="0" y="6" width="60" height="30" rx="8" fill="#DC2626" />
              <circle cx="6" cy="14" r="4" fill="#FEF08A" />
              <circle cx="6" cy="28" r="4" fill="#FEF08A" />
            </g>
            {/* No overtaking sign */}
            <g transform="translate(476, 48)">
              <rect x="26" y="38" width="5" height="58" fill="#475569" />
              <circle cx="28.5" cy="26" r="24" fill="#fff" stroke="#DC2626" strokeWidth="6" />
              <rect x="13" y="21" width="12" height="10" rx="2" fill="#DC2626" />
              <rect x="31" y="21" width="12" height="10" rx="2" fill="#111827" />
            </g>
          </g>
        );

      case 'no-helmet-phone':
        return (
          <g>
            <rect x="0" y="0" width="600" height="340" fill="#CBD5E1" />
            <rect x="0" y="0" width="600" height="125" fill="#93C5FD" />
            {/* Buildings */}
            <rect x="20" y="30" width="80" height="95" fill="#64748B" />
            <rect x="120" y="48" width="90" height="77" fill="#475569" />
            <rect x="460" y="38" width="110" height="87" fill="#64748B" />
            {/* Footpath */}
            <rect x="0" y="125" width="600" height="34" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
            {/* Road */}
            <rect x="0" y="159" width="600" height="150" fill="#334155" />
            <line x1="0" y1="234" x2="600" y2="234" stroke="#F8FAFC" strokeWidth="4" strokeDasharray="24 18" />
            {/* Pedestrian on footpath */}
            <g transform="translate(65, 95)">
              <circle cx="15" cy="14" r="10" fill="#FDE68A" />
              <rect x="6" y="26" width="18" height="32" rx="6" fill="#0EA5E9" />
              <line x1="11" y1="58" x2="7" y2="82" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
              <line x1="19" y1="58" x2="23" y2="82" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
            </g>
            {/* Scooter rider without helmet on phone */}
            <g transform="translate(220, 145)">
              <circle cx="24" cy="76" r="14" fill="#0F172A" />
              <circle cx="96" cy="76" r="14" fill="#0F172A" />
              <path d="M22 68 L85 68 L94 40 L74 40 L68 58 L28 58 Z" fill="#F59E0B" />
              {/* Rider */}
              <circle cx="54" cy="10" r="13" fill="#FDBA74" />
              <path d="M44 4 Q54 -4 64 4" fill="#1E293B" stroke="#1E293B" strokeWidth="4" />
              {/* Phone held to ear */}
              <rect x="62" y="6" width="7" height="14" rx="2" fill="#0F172A" />
              <path d="M46 25 L66 25 L70 54 L46 54 Z" fill="#EF4444" />
              <text x="60" y="-12" textAnchor="middle" fill="#FEF08A" fontSize="11" fontWeight="800">No Helmet + Call</text>
            </g>
            {/* Car obeying lane */}
            <g transform="translate(415, 168)">
              <rect x="0" y="18" width="136" height="44" rx="10" fill="#10B981" />
              <path d="M22 20 L38 2 L96 2 L114 20 Z" fill="#D1FAE5" />
              <circle cx="30" cy="62" r="10" fill="#0F172A" />
              <circle cx="106" cy="62" r="10" fill="#0F172A" />
              <text x="68" y="45" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">SAFE LANE</text>
            </g>
          </g>
        );

      case 'zebra-blocking':
        return (
          <g>
            <rect x="0" y="0" width="600" height="340" fill="#94A3B8" />
            <rect x="0" y="0" width="600" height="90" fill="#BAE6FD" />
            {/* Road */}
            <rect x="0" y="110" width="600" height="185" fill="#334155" />
            {/* Stop Line */}
            <rect x="190" y="110" width="10" height="185" fill="#FFFFFF" />
            {/* Zebra Crossing */}
            {[122, 152, 182, 212, 242, 272].map((y) => (
              <rect key={y} x="225" y={y} width="95" height="18" fill="#FFFFFF" />
            ))}
            {/* Car stopped behind stop line */}
            <g transform="translate(45, 175)">
              <rect x="0" y="14" width="120" height="42" rx="9" fill="#0EA5E9" />
              <path d="M18 16 L34 2 L86 2 L102 16 Z" fill="#E0F2FE" />
              <circle cx="28" cy="56" r="9" fill="#0F172A" />
              <circle cx="92" cy="56" r="9" fill="#0F172A" />
              <text x="60" y="39" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">STOPPED OK</text>
            </g>
            {/* SUV blocking zebra crossing */}
            <g transform="translate(208, 158)">
              <rect x="0" y="14" width="150" height="48" rx="10" fill="#EF4444" stroke="#FEF08A" strokeWidth="3" />
              <path d="M18 16 L34 -2 L112 -2 L128 16 Z" fill="#FECACA" />
              <circle cx="34" cy="62" r="10" fill="#0F172A" />
              <circle cx="118" cy="62" r="10" fill="#0F172A" />
              <text x="75" y="42" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">BLOCKING ZEBRA</text>
            </g>
            {/* Traffic light RED */}
            <g transform="translate(462, 34)">
              <rect x="20" y="96" width="8" height="70" fill="#1E293B" />
              <rect x="2" y="2" width="44" height="104" rx="10" fill="#0F172A" stroke="#475569" strokeWidth="2" />
              <circle cx="24" cy="24" r="12" fill="#EF4444" />
              <circle cx="24" cy="54" r="12" fill="#334155" />
              <circle cx="24" cy="84" r="12" fill="#334155" />
            </g>
          </g>
        );

      case 'school-zone-speed':
        return (
          <g>
            <rect x="0" y="0" width="600" height="340" fill="#DCFCE7" />
            <rect x="0" y="0" width="600" height="95" fill="#BAE6FD" />
            {/* School building */}
            <rect x="30" y="24" width="150" height="72" rx="4" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
            <text x="105" y="64" textAnchor="middle" fill="#92400E" fontSize="15" fontWeight="800">SCHOOL</text>
            {/* Road */}
            <rect x="0" y="138" width="600" height="165" fill="#334155" />
            <line x1="0" y1="220" x2="600" y2="220" stroke="#F8FAFC" strokeWidth="4" strokeDasharray="24 16" />
            {/* Parked school bus */}
            <g transform="translate(46, 128)">
              <rect x="0" y="0" width="142" height="58" rx="8" fill="#F5B800" stroke="#92400E" strokeWidth="2" />
              <rect x="14" y="10" width="24" height="18" rx="2" fill="#E0F2FE" />
              <rect x="46" y="10" width="24" height="18" rx="2" fill="#E0F2FE" />
              <rect x="78" y="10" width="24" height="18" rx="2" fill="#E0F2FE" />
              <rect x="110" y="10" width="22" height="18" rx="2" fill="#E0F2FE" />
              <circle cx="30" cy="58" r="10" fill="#0F172A" />
              <circle cx="112" cy="58" r="10" fill="#0F172A" />
              <text x="71" y="45" textAnchor="middle" fill="#0B1B3B" fontSize="10" fontWeight="800">SCHOOL BUS</text>
            </g>
            {/* Speeding red car */}
            <g transform="translate(268, 178)">
              <line x1="-26" y1="20" x2="-6" y2="20" stroke="#FEF08A" strokeWidth="3" />
              <line x1="-34" y1="30" x2="-6" y2="30" stroke="#FEF08A" strokeWidth="3" />
              <rect x="0" y="8" width="148" height="44" rx="10" fill="#DC2626" />
              <path d="M22 10 L38 -5 L108 -5 L126 10 Z" fill="#FECACA" />
              <circle cx="32" cy="52" r="9" fill="#0F172A" />
              <circle cx="116" cy="52" r="9" fill="#0F172A" />
              <text x="74" y="34" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="800">70 km/h · HONK!</text>
            </g>
            {/* School Ahead sign */}
            <g transform="translate(476, 48)">
              <rect x="28" y="54" width="5" height="48" fill="#475569" />
              <polygon points="30.5,4 60,54 1,54" fill="#fff" stroke="#DC2626" strokeWidth="5" strokeLinejoin="round" />
              <circle cx="26" cy="34" r="3.5" fill="#111827" />
              <circle cx="35" cy="37" r="3" fill="#111827" />
            </g>
          </g>
        );

      case 'ambulance-blocked':
        return (
          <g>
            <rect x="0" y="0" width="600" height="340" fill="#CBD5E1" />
            <rect x="0" y="0" width="600" height="100" fill="#BAE6FD" />
            <rect x="0" y="110" width="600" height="190" fill="#334155" />
            <line x1="0" y1="205" x2="600" y2="205" stroke="#F8FAFC" strokeWidth="4" strokeDasharray="24 18" />
            {/* Ambulance */}
            <g transform="translate(70, 134)">
              <rect x="0" y="6" width="144" height="58" rx="8" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
              <rect x="108" y="14" width="28" height="22" rx="3" fill="#BAE6FD" />
              <rect x="44" y="18" width="10" height="28" fill="#DC2626" />
              <rect x="35" y="27" width="28" height="10" fill="#DC2626" />
              <circle cx="36" cy="64" r="10" fill="#0F172A" />
              <circle cx="114" cy="64" r="10" fill="#0F172A" />
              <rect x="66" y="-4" width="20" height="10" rx="3" fill="#EF4444" />
              <rect x="86" y="-4" width="20" height="10" rx="3" fill="#3B82F6" />
              <text x="80" y="54" textAnchor="middle" fill="#DC2626" fontSize="9.5" fontWeight="800">AMBULANCE</text>
            </g>
            {/* Car refusing to yield */}
            <g transform="translate(296, 136)">
              <rect x="0" y="12" width="136" height="46" rx="10" fill="#6366F1" stroke="#EF4444" strokeWidth="3" />
              <path d="M22 14 L38 -2 L98 -2 L114 14 Z" fill="#C7D2FE" />
              <circle cx="30" cy="58" r="9" fill="#0F172A" />
              <circle cx="106" cy="58" r="9" fill="#0F172A" />
              <text x="68" y="39" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">NOT YIELDING</text>
            </g>
            {/* Hospital Sign */}
            <g transform="translate(490, 40)">
              <rect x="26" y="56" width="5" height="46" fill="#475569" />
              <rect x="2" y="2" width="52" height="52" rx="6" fill="#1D4ED8" stroke="#fff" strokeWidth="2" />
              <rect x="9" y="9" width="38" height="38" rx="3" fill="#fff" />
              <rect x="24" y="15" width="8" height="22" fill="#DC2626" />
              <rect x="17" y="22" width="22" height="8" fill="#DC2626" />
            </g>
          </g>
        );

      default: // railway-bypass
        return (
          <g>
            <rect x="0" y="0" width="600" height="340" fill="#D9F99D" />
            <rect x="0" y="0" width="600" height="88" fill="#BAE6FD" />
            {/* Tracks */}
            <rect x="370" y="0" width="110" height="340" fill="#78716C" />
            <line x1="395" y1="0" x2="395" y2="340" stroke="#1E293B" strokeWidth="6" />
            <line x1="455" y1="0" x2="455" y2="340" stroke="#1E293B" strokeWidth="6" />
            {[10, 40, 70, 100, 130, 160, 190, 220, 250, 280, 310].map((y) => (
              <rect key={y} x="382" y={y} width="86" height="8" fill="#44403C" />
            ))}
            {/* Road */}
            <rect x="0" y="150" width="600" height="125" fill="#334155" />
            {/* Lowered barrier */}
            <rect x="342" y="142" width="12" height="145" fill="#DC2626" />
            {[146, 174, 202, 230, 258].map((y) => (
              <rect key={y} x="342" y={y} width="12" height="12" fill="#FFFFFF" />
            ))}
            {/* Train */}
            <g transform="translate(388, 30)">
              <rect x="0" y="0" width="76" height="106" rx="10" fill="#1E3A8A" stroke="#F5B800" strokeWidth="3" />
              <rect x="10" y="16" width="56" height="28" rx="4" fill="#BAE6FD" />
              <circle cx="38" cy="84" r="10" fill="#FEF08A" />
              <text x="38" y="64" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="800">TRAIN</text>
            </g>
            {/* Waiting car */}
            <g transform="translate(55, 175)">
              <rect x="0" y="12" width="128" height="44" rx="9" fill="#10B981" />
              <path d="M20 14 L34 0 L92 0 L108 14 Z" fill="#D1FAE5" />
              <circle cx="28" cy="56" r="9" fill="#0F172A" />
              <circle cx="100" cy="56" r="9" fill="#0F172A" />
              <text x="64" y="38" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">WAITING</text>
            </g>
            {/* Bike weaving around gate */}
            <g transform="translate(278, 162)">
              <circle cx="14" cy="48" r="10" fill="#0F172A" />
              <circle cx="64" cy="48" r="10" fill="#0F172A" />
              <rect x="16" y="30" width="48" height="16" rx="5" fill="#EF4444" />
              <circle cx="38" cy="14" r="9" fill="#FDBA74" />
              <text x="40" y="-2" textAnchor="middle" fill="#FEF08A" fontSize="10" fontWeight="800">BYPASSING!</text>
            </g>
          </g>
        );
    }
  };

  return (
    <div className="mistake-svg-wrap">
      <svg viewBox="0 0 600 340" width="100%" style={{ display: 'block' }} role="img" aria-label={scene.title}>
        {renderArtwork()}
        {scene.hotspots.map((hs) => {
          const x = (hs.x / 100) * 600;
          const y = (hs.y / 100) * 340;
          const w = (hs.width / 100) * 600;
          const h = (hs.height / 100) * 340;
          const isSel = selectedId === hs.id;
          const isHover = hoverId === hs.id;
          const stroke = isSel
            ? hs.isMistake
              ? '#10B981'
              : '#EF4444'
            : isHover && !selectedId
              ? '#F5B800'
              : 'rgba(255,255,255,0.45)';
          const fill = isSel
            ? hs.isMistake
              ? 'rgba(16,185,129,0.22)'
              : 'rgba(239,68,68,0.22)'
            : isHover && !selectedId
              ? 'rgba(245,184,0,0.18)'
              : 'rgba(255,255,255,0.03)';

          return (
            <g
              key={hs.id}
              style={{ cursor: selectedId ? 'default' : 'pointer' }}
              onMouseEnter={() => setHoverId(hs.id)}
              onMouseLeave={() => setHoverId(null)}
              onClick={() => {
                if (!selectedId) onSelect(hs);
              }}
            >
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                rx="10"
                fill={fill}
                stroke={stroke}
                strokeWidth={isSel || isHover ? 4 : 2}
                strokeDasharray={isSel ? undefined : '6 4'}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
};
