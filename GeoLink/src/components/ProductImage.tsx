/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface ProductImageProps {
  imageKey: string;
  className?: string;
  name?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({ imageKey, className = '', name = '' }) => {
  // Return pixel-perfect vector representation of local products
  switch (imageKey) {
    case 'mtn_logo':
      return (
        <div id={`svg-mtn-${imageKey}`} className={`relative flex items-center justify-center overflow-hidden bg-amber-400 text-zinc-950 border border-amber-500/30 rounded-xl ${className}`}>
          <svg viewBox="0 0 100 100" className="w-2/3 h-2/3 select-none" fill="none">
            <ellipse cx="50" cy="50" rx="35" ry="25" fill="#FFE082" stroke="#000" strokeWidth="2.5" />
            <text x="50" y="56" fontSize="18" fontWeight="950" fill="#000" textAnchor="middle" fontFamily="'Inter', sans-serif" letterSpacing="-1">MTN</text>
            <rect x="25" y="70" width="50" height="12" rx="4" fill="#0D47A1" />
            <text x="50" y="78" fontSize="6.5" fontWeight="900" fill="#FFF" textAnchor="middle" fontFamily="monospace" letterSpacing="0.5">FAST DATA</text>
            <path d="M50 10 L50 20 M80 50 L90 50" stroke="#E65100" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'telecel_logo':
      return (
        <div id={`svg-telecel-${imageKey}`} className={`relative flex items-center justify-center overflow-hidden bg-red-600 text-white border border-red-700/30 rounded-xl ${className}`}>
          <svg viewBox="0 0 100 100" className="w-2/3 h-2/3 select-none" fill="none">
            <circle cx="50" cy="50" r="32" fill="#D32F2F" stroke="#FFF" strokeWidth="2" />
            <text x="50" y="46" fontSize="8" fontWeight="800" fill="#FFF" textAnchor="middle" fontFamily="sans-serif">telecel</text>
            <text x="50" y="60" fontSize="13" fontWeight="900" fill="#FFF" textAnchor="middle" fontFamily="sans-serif">BOSSU</text>
            <circle cx="85" cy="20" r="4" fill="#FFCDD2" />
            <path d="M15 75 Q50 85, 85 75" stroke="#FF8A80" strokeWidth="1.5" />
          </svg>
        </div>
      );

    case 'at_logo':
      return (
        <div id={`svg-at-${imageKey}`} className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-tr from-blue-900 to-red-600 text-white border border-slate-700/30 rounded-xl ${className}`}>
          <svg viewBox="0 0 100 100" className="w-2/3 h-2/3 select-none" fill="none">
            <rect x="15" y="15" width="70" height="70" rx="14" fill="#1A237E" stroke="#FF1744" strokeWidth="2" />
            <text x="50" y="44" fontSize="24" fontWeight="900" fill="#FF1744" textAnchor="middle" fontFamily="'Inter', sans-serif">at</text>
            <text x="50" y="66" fontSize="8" fontWeight="bold" fill="#FFF" textAnchor="middle" fontFamily="monospace" letterSpacing="1">BIG TIME</text>
            <circle cx="50" cy="78" r="2" fill="#FFF" />
          </svg>
        </div>
      );

    case 'waec_logo':
      return (
        <div id={`svg-waec-${imageKey}`} className={`relative flex items-center justify-center overflow-hidden bg-emerald-950 text-emerald-400 border border-emerald-800/30 rounded-xl ${className}`}>
          <svg viewBox="0 0 100 100" className="w-2/3 h-2/3 select-none" fill="none">
            <rect x="20" y="20" width="60" height="60" rx="30" fill="#1B5E20" stroke="#81C784" strokeWidth="2" />
            <path d="M30 40 L50 25 L70 40 L70 70 L30 70 Z" fill="#2E7D32" stroke="#FFF" strokeWidth="1.5" />
            <text x="50" y="55" fontSize="11" fontWeight="900" fill="#FFF" textAnchor="middle" fontFamily="sans-serif">WAEC</text>
            <text x="50" y="65" fontSize="6" fontWeight="bold" fill="#A5D6A7" textAnchor="middle" fontFamily="monospace">GENUINE</text>
            <circle cx="50" cy="33" r="3" fill="#FFD54F" />
          </svg>
        </div>
      );

    case 'shs_logo':
      return (
        <div id={`svg-shs-${imageKey}`} className={`relative flex items-center justify-center overflow-hidden bg-sky-950 text-sky-400 border border-sky-800/30 rounded-xl ${className}`}>
          <svg viewBox="0 0 100 100" className="w-2/3 h-2/3 select-none" fill="none">
            <rect x="15" y="15" width="70" height="70" rx="10" fill="#0D47A1" stroke="#29B6F6" strokeWidth="2.5" />
            <polygon points="50,22 18,38 50,54 82,38" fill="#1565C0" stroke="#FFF" strokeWidth="1.5" />
            <line x1="50" y1="54" x2="50" y2="78" stroke="#FFF" strokeWidth="2" />
            <text x="50" y="72" fontSize="9" fontWeight="900" fill="#29B6F6" textAnchor="middle" fontFamily="sans-serif">CSSPS</text>
          </svg>
        </div>
      );

    case 'ecg_logo':
      return (
        <div id={`svg-ecg-${imageKey}`} className={`relative flex items-center justify-center overflow-hidden bg-amber-950 text-amber-400 border border-amber-800/30 rounded-xl ${className}`}>
          <svg viewBox="0 0 100 100" className="w-2/3 h-2/3 select-none" fill="none">
            <rect x="15" y="15" width="70" height="70" rx="14" fill="#3E2723" stroke="#FFB74D" strokeWidth="2" />
            <circle cx="50" cy="45" r="18" fill="#E65100" stroke="#FFB74D" strokeWidth="1.5" />
            <path d="M50 32 L40 48 L48 48 L46 58 L58 42 L50 42 Z" fill="#FFE082" />
            <text x="50" y="74" fontSize="10" fontWeight="900" fill="#FFB74D" textAnchor="middle" fontFamily="sans-serif">ECG SMART</text>
          </svg>
        </div>
      );

    case 'gwcl_logo':
      return (
        <div id={`svg-gwcl-${imageKey}`} className={`relative flex items-center justify-center overflow-hidden bg-blue-950 text-blue-400 border border-blue-800/30 rounded-xl ${className}`}>
          <svg viewBox="0 0 100 100" className="w-2/3 h-2/3 select-none" fill="none">
            <rect x="20" y="20" width="60" height="60" rx="12" fill="#0277BD" stroke="#00B0FF" strokeWidth="2" />
            <path d="M50 25 C65 45, 68 55, 68 64 C68 74, 60 80, 50 80 C40 80, 32 74, 32 64 C32 55, 35 45, 50 25 Z" fill="#00E5FF" opacity="0.8" />
            <text x="50" y="68" fontSize="10" fontWeight="bold" fill="#01579B" textAnchor="middle" fontFamily="sans-serif">GWCL</text>
          </svg>
        </div>
      );

    case 'cocoa_powder':
      return (
        <div id={`svg-cocoa-${imageKey}`} className={`relative flex items-center justify-center overflow-hidden bg-amber-950/20 text-amber-900 border border-amber-900/10 rounded-xl ${className}`}>
          <svg viewBox="0 0 100 100" className="w-2/3 h-2/3 select-none" fill="none">
            {/* Cocoa Pod Shape */}
            <path d="M50 15 C65 25, 75 40, 75 55 C75 75, 60 85, 50 85 C40 85, 25 75, 25 55 C25 40, 35 25, 50 15 Z" fill="url(#cocoaGrad)" stroke="#6F4E37" strokeWidth="2" />
            <path d="M50 15 C52 30, 52 70, 50 85" stroke="#4a301e" strokeWidth="1" strokeDasharray="3 3" />
            <path d="M35 30 C42 40, 42 70, 35 75" stroke="#4a301e" strokeWidth="0.75" />
            <path d="M65 30 C58 40, 58 70, 65 75" stroke="#4a301e" strokeWidth="0.75" />
            {/* Powder scoop */}
            <path d="M20 75 Q45 65, 70 80 L75 85 L15 85 Z" fill="#4B2C11" opacity="0.9" />
            <circle cx="50" cy="50" r="14" fill="#F3E5AB" stroke="#6F4E37" strokeWidth="1.5" />
            <text x="50" y="53" fontSize="8" fontWeight="bold" fill="#6F4E37" textAnchor="middle" fontFamily="sans-serif">100%</text>
            <text x="50" y="61" fontSize="5" fontWeight="black" fill="#D2691E" textAnchor="middle" fontFamily="sans-serif">COCOA</text>
            {/* Color definition */}
            <defs>
              <linearGradient id="cocoaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#C2B280" />
                <stop offset="50%" stopColor="#8B5A2B" />
                <stop offset="100%" stopColor="#3B1E08" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      );

    case 'shea_butter':
      return (
        <div id={`svg-shea-${imageKey}`} className={`relative flex items-center justify-center overflow-hidden bg-amber-50 text-amber-800 border border-amber-900/10 rounded-xl ${className}`}>
          <svg viewBox="0 0 100 100" className="w-2/3 h-2/3 select-none" fill="none">
            {/* Cosmetic Bowl */}
            <path d="M15 45 C15 30, 85 30, 85 45 C85 65, 70 85, 50 85 C30 85, 15 65, 15 45 Z" fill="url(#containerGrad)" stroke="#A0522D" strokeWidth="1.5" />
            {/* Cream heap inside */}
            <path d="M22 42 C18 30, 32 18, 50 15 C70 12, 85 24, 78 42 C72 40, 60 38, 50 38 C35 38, 25 40, 22 42 Z" fill="#FFFDF0" stroke="#E6DFB8" strokeWidth="1" />
            <ellipse cx="50" cy="40" rx="28" ry="8" fill="#FFF9DF" opacity="0.9" />
            <path d="M42 32 Q50 25, 48 40" stroke="#FFF" strokeWidth="1.5" strokeLinecap="round" />
            {/* Shea nuts */}
            <circle cx="28" cy="74" r="8" fill="#5C3317" />
            <path d="M24 70 C24 66, 32 66, 32 70" fill="#E6DFB8" opacity="0.3" />
            <ellipse cx="70" cy="76" rx="9" ry="6" fill="#8B4513" transform="rotate(20 70 76)" />
            {/* Leaf */}
            <path d="M68 60 Q85 55, 87 72 Q72 75, 68 60 Z" fill="#2E8B57" stroke="#1E5631" strokeWidth="1" />
            <text x="50" y="58" fontSize="5" fontWeight="bold" fill="#8B4513" textAnchor="middle" fontFamily="monospace">PURE SHEA</text>
            <defs>
              <linearGradient id="containerGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#DFD1A5" />
                <stop offset="100%" stopColor="#A0522D" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      );

    case 'kente_stole':
      return (
        <div id={`svg-kente-${imageKey}`} className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-amber-500/20 via-red-500/10 to-green-500/20 text-yellow-800 border border-yellow-600/20 rounded-xl ${className}`}>
          {/* Authentic Ghanaian Kente Geometry Patterns */}
          <div className="absolute inset-2 flex flex-col justify-between opacity-95">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-4 flex w-full gap-0.5" style={{ transform: `rotate(${i % 2 === 0 ? '0deg' : '0.5deg'})` }}>
                <div className="flex-1 bg-red-600 border-r border-amber-400" />
                <div className="flex-1 bg-amber-500 border-r border-green-600" />
                <div className="flex-[2] bg-yellow-400 flex items-center justify-center text-[5px] font-bold text-black font-mono">⚡</div>
                <div className="flex-1 bg-green-600 border-r border-yellow-500" />
                <div className="flex-1 bg-yellow-400" />
                <div className="flex-[2] bg-black flex flex-col justify-around py-0.5">
                  <div className="h-0.5 bg-yellow-400 w-full" />
                  <div className="h-0.5 bg-red-500 w-full" />
                </div>
              </div>
            ))}
          </div>
          <div className="absolute bg-white/95 px-3 py-1 text-center border border-yellow-600 rounded-md shadow-md">
            <span className="block text-[8px] font-bold text-yellow-950 tracking-wider">BONWIRE</span>
            <span className="block text-[12px] font-extrabold text-amber-600 font-serif">KENTE</span>
          </div>
        </div>
      );

    case 'bolga_basket':
      return (
        <div id={`svg-basket-${imageKey}`} className={`relative flex items-center justify-center overflow-hidden bg-rose-50 border border-amber-900/10 rounded-xl ${className}`}>
          <svg viewBox="0 0 100 100" className="w-2/3 h-2/3 select-none" fill="none">
            {/* Basket Handle */}
            <path d="M30 40 C30 10, 70 10, 70 40" stroke="#4A2F13" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <path d="M30 40 C30 10, 70 10, 70 40" stroke="#FFD700" strokeWidth="1.5" strokeDasharray="2 3" strokeLinecap="round" fill="none" />
            {/* Basket Body */}
            <path d="M15 40 Q50 35, 85 40 L72 82 Q50 88, 28 82 Z" fill="url(#basketWeave)" stroke="#8B5A2B" strokeWidth="2.5" />
            {/* Colorful Weave Lines */}
            <path d="M22 52 Q50 48, 78 52" stroke="#B22222" strokeWidth="4" />
            <path d="M25 64 Q50 59, 75 64" stroke="#008080" strokeWidth="4" />
            <path d="M27 75 Q50 71, 73 75" stroke="#FF8C00" strokeWidth="4" />
            <defs>
              <linearGradient id="basketWeave" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#CD853F" />
                <stop offset="50%" stopColor="#CDAE70" />
                <stop offset="100%" stopColor="#8A5A2B" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      );

    case 'shito_sauce':
      return (
        <div id={`svg-shito-${imageKey}`} className={`relative flex items-center justify-center overflow-hidden bg-red-950/20 text-red-950 border border-red-950/10 rounded-xl ${className}`}>
          <svg viewBox="0 0 100 100" className="w-2/3 h-2/3 select-none" fill="none">
            {/* Glass Jar Body */}
            <rect x="25" y="28" width="50" height="52" rx="12" fill="#240A07" stroke="#4F0904" strokeWidth="2.5" />
            <rect x="28" y="32" width="44" height="44" rx="8" fill="#1C0604" />
            {/* Spicy red light glow inside */}
            <ellipse cx="50" cy="55" rx="16" ry="12" fill="#D32F2F" opacity="0.4" filter="blur(2px)" />
            {/* Metal Jar Cap */}
            <rect x="33" y="16" width="34" height="12" rx="2" fill="url(#goldCap)" stroke="#8e7330" strokeWidth="1.5" />
            <line x1="39" y1="16" x2="39" y2="28" stroke="#4F0904" strokeWidth="1.5" />
            <line x1="45" y1="16" x2="45" y2="28" stroke="#4F0904" strokeWidth="1.5" />
            <line x1="50" y1="16" x2="50" y2="28" stroke="#4F0904" strokeWidth="1.5" />
            <line x1="55" y1="16" x2="55" y2="28" stroke="#4F0904" strokeWidth="1.5" />
            <line x1="61" y1="16" x2="61" y2="28" stroke="#4F0904" strokeWidth="1.5" />
            {/* Product Label */}
            <rect x="30" y="44" width="40" height="22" rx="2" fill="#FFFDF0" stroke="#8B0000" strokeWidth="1" />
            <text x="50" y="52" fontSize="5.5" fontWeight="black" fill="#8B0000" textAnchor="middle" fontFamily="sans-serif">🌶️ SHITO</text>
            <text x="50" y="59" fontSize="3" fontWeight="bold" fill="#000" textAnchor="middle" fontFamily="sans-serif">EXTRA HOT</text>
            <defs>
              <linearGradient id="goldCap" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8c783c" />
                <stop offset="50%" stopColor="#FFD700" />
                <stop offset="100%" stopColor="#8c783c" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      );

    case 'solar_powerbank':
      return (
        <div id={`svg-solar-${imageKey}`} className={`relative flex items-center justify-center overflow-hidden bg-slate-900 text-cyan-400 border border-slate-700 rounded-xl ${className}`}>
          <svg viewBox="0 0 100 100" className="w-2/3 h-2/3 select-none" fill="none">
            {/* Rugged Outer Shell */}
            <rect x="25" y="12" width="50" height="76" rx="6" fill="#1C212D" stroke="#334155" strokeWidth="2.5" />
            {/* Orange Corner Accents */}
            <rect x="22" y="16" width="6" height="12" rx="1" fill="#FF7F50" />
            <rect x="72" y="16" width="6" height="12" rx="1" fill="#FF7F50" />
            <rect x="22" y="70" width="6" height="12" rx="1" fill="#FF7F50" />
            <rect x="72" y="70" width="6" height="12" rx="1" fill="#FF7F50" />
            {/* Solar Panel Cells grid */}
            <rect x="32" y="24" width="36" height="36" rx="2" fill="#111827" stroke="#FF7F50" strokeWidth="0.75" />
            {/* Solar panels divisions */}
            <line x1="44" y1="24" x2="44" y2="60" stroke="#334155" strokeWidth="1" />
            <line x1="56" y1="24" x2="56" y2="60" stroke="#334155" strokeWidth="1" />
            <line x1="32" y1="36" x2="68" y2="36" stroke="#334155" strokeWidth="1" />
            <line x1="32" y1="48" x2="68" y2="48" stroke="#334155" strokeWidth="1" />
            {/* Solar Rays Icon */}
            <circle cx="50" cy="42" r="5" fill="#FFA500" opacity="0.65" />
            {/* Battery Indicator LEDs */}
            <circle cx="36" cy="18" r="1.5" fill="#39FF14" />
            <circle cx="42" cy="18" r="1.5" fill="#39FF14" />
            <circle cx="48" cy="18" r="1.5" fill="#39FF14" />
            <circle cx="54" cy="18" r="1.5" fill="#39FF14" />
            {/* Ultra bright emergency flashlight */}
            <polygon points="40,84 60,84 64,88 36,88" fill="#FFF" opacity="0.9" />
            <text x="50" y="72" fontSize="5" fontWeight="bold" fill="#00E5FF" textAnchor="middle" fontFamily="monospace">⚡ 20,000mAh</text>
          </svg>
        </div>
      );

    case 'asanka':
      return (
        <div id={`svg-asanka-${imageKey}`} className={`relative flex items-center justify-center overflow-hidden bg-stone-100 text-stone-750 border border-stone-300 rounded-xl ${className}`}>
          <svg viewBox="0 0 100 100" className="w-2/3 h-2/3 select-none" fill="none">
            {/* Grinding Terracotta Bowl base */}
            <polygon points="12,38 88,38 78,76 22,76" fill="url(#clayGrad)" stroke="#6E3D2A" strokeWidth="2" />
            {/* Inside ridges */}
            <ellipse cx="50" cy="38" rx="38" ry="10" fill="#753C2A" stroke="#4E2316" strokeWidth="1" />
            {/* Grooves for grinding */}
            <path d="M22 38 C40 44, 50 44, 78 38" stroke="#4E2316" strokeWidth="0.8" strokeDasharray="3 3" />
            <path d="M26 42 C40 47, 50 47, 74 42" stroke="#4E2316" strokeWidth="0.8" strokeDasharray="2 2" />
            {/* Wood tapoli (pestle) leaning */}
            <path d="M42 50 L58 16 C60 12, 68 15, 66 20 L52 64" fill="#A0522D" stroke="#5C2E0B" strokeWidth="2.5" strokeLinecap="round" />
            {/* Spicy Pepper inside bowl */}
            <path d="M36 42 C30 38, 48 30, 48 42 Z" fill="#D32F2F" />
            <path d="M48 38 Q48 34, 46 32" stroke="#388E3C" strokeWidth="1" />
            <text x="50" y="85" fontSize="4.5" fontWeight="bold" fill="#6E3D2A" textAnchor="middle" fontFamily="sans-serif">ASANKA & TAPOLI</text>
            <defs>
              <linearGradient id="clayGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#A0522D" />
                <stop offset="100%" stopColor="#5C2E0B" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      );

    case 'citronella_soap':
      return (
        <div id={`svg-soap-${imageKey}`} className={`relative flex items-center justify-center overflow-hidden bg-teal-50 text-teal-900 border border-teal-200 rounded-xl ${className}`}>
          <svg viewBox="0 0 100 100" className="w-2/3 h-2/3 select-none" fill="none">
            {/* Organic Soap Block */}
            <rect x="18" y="24" width="64" height="42" rx="4" fill="url(#soapGrad)" stroke="#0D5C3A" strokeWidth="1.75" />
            {/* Organic Embossing */}
            <rect x="24" y="29" width="52" height="32" rx="2" stroke="#FFF" strokeWidth="0.75" strokeDasharray="1.5 1.5" fill="none" opacity="0.7" />
            <text x="50" y="46" fontSize="5" fontWeight="black" fill="#FFF" textAnchor="middle" fontFamily="sans-serif" letterSpacing="1">CITRONELLA</text>
            <text x="50" y="53" fontSize="3" fontWeight="bold" fill="#0D5C3A" textAnchor="middle" fontFamily="sans-serif">NATURAL ORGANIC</text>
            {/* Lemongrass Stems on side */}
            <line x1="12" y1="78" x2="48" y2="70" stroke="#87A96B" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="10" y1="84" x2="52" y2="72" stroke="#556B2F" strokeWidth="1.75" strokeLinecap="round" />
            {/* Suds Bubbles at top */}
            <circle cx="28" cy="18" r="4" fill="#FFF" opacity="0.65" stroke="#20B2AA" strokeWidth="0.5" />
            <circle cx="34" cy="14" r="2.5" fill="#FFF" opacity="0.45" stroke="#20B2AA" strokeWidth="0.5" />
            <circle cx="70" cy="20" r="3.5" fill="#FFF" opacity="0.55" stroke="#20B2AA" strokeWidth="0.5" />
            <defs>
              <linearGradient id="soapGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#98FF98" />
                <stop offset="50%" stopColor="#3CB371" />
                <stop offset="100%" stopColor="#006400" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      );

    default:
      // High fidelity fallback using the first letters of its name
      const initials = name ? name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() : 'DM';
      return (
        <div id={`svg-gen-${imageKey}`} className={`relative flex flex-col items-center justify-center bg-radial from-amber-50 to-amber-100 text-amber-900 border border-amber-900/10 rounded-xl ${className}`}>
          <div className="font-serif font-extrabold text-2xl tracking-widest text-amber-700">{initials}</div>
          <p className="mt-1 text-[8px] font-mono tracking-wider opacity-60">LOCAL SHOPPING</p>
        </div>
      );
  }
};
