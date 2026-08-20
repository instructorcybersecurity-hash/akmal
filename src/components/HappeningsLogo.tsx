import React from "react";

interface LogoProps {
  size?: number;
  showText?: boolean;
  className?: string;
}

export default function HappeningsLogo({ size = 48, showText = false, className = "" }: LogoProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Official Happenings Badge Logo SVG matching exact brand emblem */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 500 500"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0 select-none drop-shadow-md"
      >
        {/* Outer Warm Gold Ring */}
        <circle cx="250" cy="250" r="242" fill="#F2A83B" />
        
        {/* Inner Dark Chocolate Circle */}
        <circle cx="250" cy="250" r="226" fill="#2B1B0E" />
        
        {/* Centered Brand Text "Happenings" */}
        <text
          x="50%"
          y="54%"
          textAnchor="middle"
          fill="#F2A83B"
          fontSize="76"
          fontWeight="bold"
          fontFamily="Georgia, 'Times New Roman', 'Playfair Display', serif"
          letterSpacing="-0.5px"
        >
          Happenings
        </text>
      </svg>
      
      {showText && (
        <div className="leading-tight">
          <h2 className="text-sm font-display font-extrabold text-[#2D1F13] tracking-tight">
            Happenings <span className="text-[#F2A83B]">Events Co.</span>
          </h2>
          <p className="text-[9px] font-mono font-medium text-amber-900/80 uppercase tracking-widest">
            Enterprise Operations ERP
          </p>
        </div>
      )}
    </div>
  );
}
