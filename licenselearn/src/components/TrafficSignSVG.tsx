import React from 'react';

interface TrafficSignSVGProps {
  signId: string;
  size?: number;
  className?: string;
}

export const TrafficSignSVG: React.FC<TrafficSignSVGProps> = ({ signId, size = 120, className = '' }) => {
  const renderSign = () => {
    switch (signId) {
      case 'stop':
        return (
          <g>
            <polygon points="35,6 65,6 94,35 94,65 65,94 35,94 6,65 6,35" fill="#DC2626" stroke="#FFFFFF" strokeWidth="4" />
            <polygon points="37,10 63,10 90,37 90,63 63,90 37,90 10,63 10,37" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
            <text x="50" y="59" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="900" fontFamily="Plus Jakarta Sans, Arial, sans-serif" letterSpacing="1">STOP</text>
          </g>
        );

      case 'give-way':
        return (
          <g>
            <polygon points="8,14 92,14 50,88" fill="#FFFFFF" stroke="#DC2626" strokeWidth="9" strokeLinejoin="round" />
            <text x="50" y="40" textAnchor="middle" fill="#111827" fontSize="11.5" fontWeight="800" fontFamily="Plus Jakarta Sans, Arial, sans-serif">GIVE</text>
            <text x="50" y="54" textAnchor="middle" fill="#111827" fontSize="11.5" fontWeight="800" fontFamily="Plus Jakarta Sans, Arial, sans-serif">WAY</text>
          </g>
        );

      case 'no-entry':
        return (
          <g>
            <circle cx="50" cy="50" r="44" fill="#DC2626" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="16" y="41" width="68" height="18" rx="3" fill="#FFFFFF" />
          </g>
        );

      case 'one-way':
        return (
          <g>
            <circle cx="50" cy="50" r="43" fill="#FFFFFF" stroke="#DC2626" strokeWidth="9" />
            <path d="M50 74 L50 28 M36 42 L50 26 L64 42" fill="none" stroke="#111827" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            <text x="50" y="83" textAnchor="middle" fill="#111827" fontSize="8" fontWeight="800">ONE WAY</text>
          </g>
        );

      case 'no-parking':
        return (
          <g>
            <circle cx="50" cy="50" r="43" fill="#1D4ED8" stroke="#DC2626" strokeWidth="9" />
            <text x="50" y="65" textAnchor="middle" fill="#FFFFFF" fontSize="48" fontWeight="900" fontFamily="Plus Jakarta Sans, Arial, sans-serif">P</text>
            <line x1="21" y1="21" x2="79" y2="79" stroke="#DC2626" strokeWidth="9" strokeLinecap="round" />
          </g>
        );

      case 'no-stopping':
        return (
          <g>
            <circle cx="50" cy="50" r="43" fill="#1D4ED8" stroke="#DC2626" strokeWidth="9" />
            <line x1="21" y1="21" x2="79" y2="79" stroke="#DC2626" strokeWidth="9" strokeLinecap="round" />
            <line x1="79" y1="21" x2="21" y2="79" stroke="#DC2626" strokeWidth="9" strokeLinecap="round" />
          </g>
        );

      case 'speed-limit-50':
        return (
          <g>
            <circle cx="50" cy="50" r="43" fill="#FFFFFF" stroke="#DC2626" strokeWidth="9" />
            <text x="50" y="64" textAnchor="middle" fill="#111827" fontSize="40" fontWeight="900" fontFamily="Plus Jakarta Sans, Arial, sans-serif">50</text>
          </g>
        );

      case 'u-turn-prohibited':
        return (
          <g>
            <circle cx="50" cy="50" r="43" fill="#FFFFFF" stroke="#DC2626" strokeWidth="9" />
            <path d="M63 72 L63 40 A13 13 0 0 0 37 40 L37 58" fill="none" stroke="#111827" strokeWidth="7" strokeLinecap="round" />
            <polygon points="28,53 46,53 37,68" fill="#111827" />
            <line x1="21" y1="21" x2="79" y2="79" stroke="#DC2626" strokeWidth="8.5" strokeLinecap="round" />
          </g>
        );

      case 'horn-prohibited':
        return (
          <g>
            <circle cx="50" cy="50" r="43" fill="#FFFFFF" stroke="#DC2626" strokeWidth="9" />
            <path d="M24 52 L42 52 L60 36 L60 68 L42 56 L24 56 Z" fill="#111827" />
            <path d="M67 42 Q74 52 67 62" fill="none" stroke="#111827" strokeWidth="4" strokeLinecap="round" />
            <line x1="21" y1="21" x2="79" y2="79" stroke="#DC2626" strokeWidth="8.5" strokeLinecap="round" />
          </g>
        );

      case 'no-overtaking':
        return (
          <g>
            <circle cx="50" cy="50" r="43" fill="#FFFFFF" stroke="#DC2626" strokeWidth="9" />
            {/* Left overtaking red car */}
            <rect x="22" y="47" width="22" height="14" rx="4" fill="#DC2626" />
            <path d="M26 47 L29 39 L38 39 L41 47 Z" fill="#DC2626" />
            <circle cx="27" cy="63" r="3.5" fill="#DC2626" />
            <circle cx="39" cy="63" r="3.5" fill="#DC2626" />
            {/* Right black car */}
            <rect x="54" y="47" width="22" height="14" rx="4" fill="#111827" />
            <path d="M58 47 L61 39 L70 39 L73 47 Z" fill="#111827" />
            <circle cx="59" cy="63" r="3.5" fill="#111827" />
            <circle cx="71" cy="63" r="3.5" fill="#111827" />
          </g>
        );

      case 'right-turn-prohibited':
        return (
          <g>
            <circle cx="50" cy="50" r="43" fill="#FFFFFF" stroke="#DC2626" strokeWidth="9" />
            <path d="M38 74 L38 45 Q38 36 47 36 L66 36" fill="none" stroke="#111827" strokeWidth="7" strokeLinecap="round" />
            <polygon points="60,26 75,36 60,46" fill="#111827" />
            <line x1="21" y1="21" x2="79" y2="79" stroke="#DC2626" strokeWidth="8.5" strokeLinecap="round" />
          </g>
        );

      case 'no-left-turn':
        return (
          <g>
            <circle cx="50" cy="50" r="43" fill="#FFFFFF" stroke="#DC2626" strokeWidth="9" />
            <path d="M62 74 L62 45 Q62 36 53 36 L34 36" fill="none" stroke="#111827" strokeWidth="7" strokeLinecap="round" />
            <polygon points="40,26 25,36 40,46" fill="#111827" />
            <line x1="21" y1="21" x2="79" y2="79" stroke="#DC2626" strokeWidth="8.5" strokeLinecap="round" />
          </g>
        );

      case 'compulsory-keep-left':
        return (
          <g>
            <circle cx="50" cy="50" r="44" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="3" />
            <path d="M66 32 L34 64" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" />
            <polyline points="33,47 33,65 51,65" fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case 'compulsory-turn-left':
        return (
          <g>
            <circle cx="50" cy="50" r="44" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="3" />
            <path d="M62 72 L62 44 Q62 36 54 36 L30 36" fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" />
            <polyline points="42,24 27,36 42,48" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case 'pedestrian-crossing':
        return (
          <g>
            <polygon points="50,8 92,86 8,86" fill="#FFFFFF" stroke="#DC2626" strokeWidth="8" strokeLinejoin="round" />
            {/* Zebra stripes */}
            <rect x="26" y="71" width="9" height="6" fill="#111827" />
            <rect x="40" y="71" width="9" height="6" fill="#111827" />
            <rect x="54" y="71" width="9" height="6" fill="#111827" />
            <rect x="68" y="71" width="8" height="6" fill="#111827" />
            {/* Walking figure */}
            <circle cx="50" cy="40" r="5" fill="#111827" />
            <path d="M50 46 L50 58 L41 69 M50 58 L59 69 M41 53 L50 49 L59 55" fill="none" stroke="#111827" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case 'school-ahead':
        return (
          <g>
            <polygon points="50,8 92,86 8,86" fill="#FFFFFF" stroke="#DC2626" strokeWidth="8" strokeLinejoin="round" />
            {/* Larger child */}
            <circle cx="42" cy="46" r="4.5" fill="#111827" />
            <path d="M42 52 L42 66 L36 76 M42 66 L48 76 M35 58 L42 54 L50 58" fill="none" stroke="#111827" strokeWidth="3.8" strokeLinecap="round" />
            {/* Smaller child */}
            <circle cx="59" cy="52" r="3.8" fill="#111827" />
            <path d="M59 57 L59 68 L54 76 M59 68 L64 76 M51 60 L59 59 L66 63" fill="none" stroke="#111827" strokeWidth="3.4" strokeLinecap="round" />
          </g>
        );

      case 'narrow-road':
        return (
          <g>
            <polygon points="50,8 92,86 8,86" fill="#FFFFFF" stroke="#DC2626" strokeWidth="8" strokeLinejoin="round" />
            <path d="M36 76 L36 58 L43 46 L43 34" fill="none" stroke="#111827" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M64 76 L64 58 L57 46 L57 34" fill="none" stroke="#111827" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case 'railway-crossing':
        return (
          <g>
            <polygon points="50,8 92,86 8,86" fill="#FFFFFF" stroke="#DC2626" strokeWidth="8" strokeLinejoin="round" />
            <rect x="27" y="54" width="46" height="4" fill="#111827" />
            <rect x="27" y="68" width="46" height="4" fill="#111827" />
            <line x1="32" y1="49" x2="32" y2="75" stroke="#111827" strokeWidth="4" />
            <line x1="44" y1="49" x2="44" y2="75" stroke="#111827" strokeWidth="4" />
            <line x1="56" y1="49" x2="56" y2="75" stroke="#111827" strokeWidth="4" />
            <line x1="68" y1="49" x2="68" y2="75" stroke="#111827" strokeWidth="4" />
          </g>
        );

      case 'speed-breaker':
        return (
          <g>
            <polygon points="50,8 92,86 8,86" fill="#FFFFFF" stroke="#DC2626" strokeWidth="8" strokeLinejoin="round" />
            <path d="M24 72 L36 72 Q50 48 64 72 L76 72 Z" fill="#111827" />
          </g>
        );

      case 'right-hand-curve':
        return (
          <g>
            <polygon points="50,8 92,86 8,86" fill="#FFFFFF" stroke="#DC2626" strokeWidth="8" strokeLinejoin="round" />
            <path d="M40 75 L40 56 Q40 46 50 46 L63 46" fill="none" stroke="#111827" strokeWidth="6.5" strokeLinecap="round" />
            <polygon points="58,36 73,46 58,56" fill="#111827" />
          </g>
        );

      case 'slippery-road':
        return (
          <g>
            <polygon points="50,8 92,86 8,86" fill="#FFFFFF" stroke="#DC2626" strokeWidth="8" strokeLinejoin="round" />
            <path d="M36 53 L64 53 L60 42 L40 42 Z" fill="#111827" />
            <rect x="33" y="51" width="34" height="7" rx="2" fill="#111827" />
            <path d="M39 60 Q32 68 42 76" fill="none" stroke="#111827" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M61 60 Q54 68 64 76" fill="none" stroke="#111827" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );

      case 'falling-rocks':
        return (
          <g>
            <polygon points="50,8 92,86 8,86" fill="#FFFFFF" stroke="#DC2626" strokeWidth="8" strokeLinejoin="round" />
            <polygon points="24,76 24,35 39,45 48,76" fill="#111827" />
            <circle cx="57" cy="48" r="4" fill="#111827" />
            <circle cx="64" cy="60" r="5" fill="#111827" />
            <circle cx="56" cy="70" r="3.5" fill="#111827" />
            <circle cx="71" cy="72" r="3" fill="#111827" />
          </g>
        );

      case 'men-at-work':
        return (
          <g>
            <polygon points="50,8 92,86 8,86" fill="#FFFFFF" stroke="#DC2626" strokeWidth="8" strokeLinejoin="round" />
            <circle cx="48" cy="42" r="4.5" fill="#111827" />
            <path d="M48 47 L44 61 L38 74 M44 61 L52 74 M46 51 L60 58" fill="none" stroke="#111827" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M56 74 Q64 60 72 74 Z" fill="#111827" />
          </g>
        );

      case 'roundabout-ahead':
        return (
          <g>
            <polygon points="50,8 92,86 8,86" fill="#FFFFFF" stroke="#DC2626" strokeWidth="8" strokeLinejoin="round" />
            <circle cx="50" cy="59" r="14" fill="none" stroke="#111827" strokeWidth="5.5" strokeDasharray="18 8" />
            <polygon points="48,40 57,45 48,50" fill="#111827" />
            <polygon points="68,61 62,69 58,59" fill="#111827" />
            <polygon points="34,63 40,54 44,64" fill="#111827" />
          </g>
        );

      case 'gap-in-median':
        return (
          <g>
            <polygon points="50,8 92,86 8,86" fill="#FFFFFF" stroke="#DC2626" strokeWidth="8" strokeLinejoin="round" />
            <line x1="50" y1="36" x2="50" y2="76" stroke="#111827" strokeWidth="7" strokeLinecap="round" />
            <line x1="30" y1="56" x2="70" y2="56" stroke="#111827" strokeWidth="7" strokeLinecap="round" />
          </g>
        );

      case 'hospital':
        return (
          <g>
            <rect x="8" y="8" width="84" height="84" rx="10" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="18" y="18" width="64" height="64" rx="5" fill="#FFFFFF" />
            {/* Red cross */}
            <rect x="44" y="25" width="12" height="28" fill="#DC2626" />
            <rect x="36" y="33" width="28" height="12" fill="#DC2626" />
            {/* Bed */}
            <line x1="25" y1="57" x2="25" y2="73" stroke="#111827" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="75" y1="61" x2="75" y2="73" stroke="#111827" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="25" y1="66" x2="75" y2="66" stroke="#111827" strokeWidth="5" />
            <circle cx="33" cy="59" r="4" fill="#111827" />
          </g>
        );

      case 'parking':
        return (
          <g>
            <rect x="8" y="8" width="84" height="84" rx="10" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="16" y="16" width="68" height="68" rx="6" fill="none" stroke="#FFFFFF" strokeWidth="3.5" />
            <text x="50" y="69" textAnchor="middle" fill="#FFFFFF" fontSize="54" fontWeight="900" fontFamily="Plus Jakarta Sans, Arial, sans-serif">P</text>
          </g>
        );

      case 'petrol-pump':
        return (
          <g>
            <rect x="8" y="8" width="84" height="84" rx="10" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="18" y="18" width="64" height="64" rx="5" fill="#FFFFFF" />
            <rect x="31" y="29" width="28" height="44" rx="3" fill="#111827" />
            <rect x="36" y="34" width="18" height="12" rx="1" fill="#FFFFFF" />
            <path d="M59 38 L67 44 L67 62 Q67 68 62 68 L59 68" fill="none" stroke="#111827" strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );

      case 'first-aid-post':
        return (
          <g>
            <rect x="8" y="8" width="84" height="84" rx="10" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="18" y="18" width="64" height="64" rx="5" fill="#FFFFFF" />
            <rect x="42" y="26" width="16" height="48" rx="2" fill="#DC2626" />
            <rect x="26" y="42" width="48" height="16" rx="2" fill="#DC2626" />
          </g>
        );

      case 'eating-place':
        return (
          <g>
            <rect x="8" y="8" width="84" height="84" rx="10" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="18" y="18" width="64" height="64" rx="5" fill="#FFFFFF" />
            {/* Fork */}
            <path d="M35 28 L35 44 M40 28 L40 44 M45 28 L45 44 M35 44 Q40 49 45 44 M40 48 L40 73" fill="none" stroke="#111827" strokeWidth="3.5" strokeLinecap="round" />
            {/* Spoon */}
            <ellipse cx="62" cy="36" rx="6.5" ry="9.5" fill="#111827" />
            <line x1="62" y1="45" x2="62" y2="73" stroke="#111827" strokeWidth="4.2" strokeLinecap="round" />
          </g>
        );

      case 'no-through-road':
        return (
          <g>
            <rect x="8" y="8" width="84" height="84" rx="10" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="43" y="34" width="14" height="44" fill="#FFFFFF" />
            <rect x="25" y="24" width="50" height="14" rx="2" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
        );

      case 'pedestrian-subway':
        return (
          <g>
            <rect x="8" y="8" width="84" height="84" rx="10" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="18" y="18" width="64" height="64" rx="5" fill="#FFFFFF" />
            <polyline points="24,69 39,69 39,58 52,58 52,47 65,47 65,36 76,36" fill="none" stroke="#111827" strokeWidth="4.5" strokeLinejoin="round" />
            <circle cx="42" cy="32" r="4.5" fill="#111827" />
            <path d="M42 38 L42 48 L35 55 M42 48 L50 53" fill="none" stroke="#111827" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );

      default:
        return (
          <g>
            <circle cx="50" cy="50" r="42" fill="#E2E8F0" stroke="#64748B" strokeWidth="4" />
            <text x="50" y="57" textAnchor="middle" fill="#334155" fontSize="28" fontWeight="800">?</text>
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={`traffic-sign-svg ${className}`}
      role="img"
      aria-label={signId.replace(/-/g, ' ')}
    >
      {renderSign()}
    </svg>
  );
};
