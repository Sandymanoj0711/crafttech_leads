import React from 'react';

interface LogoProps {
  light?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({ light = false, size = 'md' }) => {
  const iconSize = size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-xl flex items-center justify-center font-extrabold shadow-sm ${
          light
            ? 'bg-white text-[#064E3B]'
            : 'bg-[#064E3B] text-white'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-5 h-5"
        >
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      </div>
      <div className="leading-tight">
        <div
          className={`${textSize} font-bold tracking-tight ${
            light ? 'text-white' : 'text-[#0F172A]'
          }`}
        >
          Craft<span className={light ? 'text-[#10B981]' : 'text-[#047857]'}>Leads</span>
        </div>
        <div
          className={`text-[10px] font-medium tracking-wider uppercase ${
            light ? 'text-emerald-200/80' : 'text-[#475569]'
          }`}
        >
          by CraftTech
        </div>
      </div>
    </div>
  );
};
