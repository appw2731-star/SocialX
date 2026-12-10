import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', showWordmark = true }) => {
  const dim = size === 'sm' ? 'w-8 h-8 rounded-lg' : size === 'lg' ? 'w-12 h-12 rounded-2xl' : 'w-9 h-9 rounded-xl';
  return (
    <span className="inline-flex items-center gap-2.5 shrink-0 select-none">
      <img
        src="/src/assets/images/socialx_logo_1796882591705.jpg"
        alt="SocialX emblem"
        referrerPolicy="no-referrer"
        className={`${dim} object-cover ring-1 ring-white/15 shadow-lg shadow-violet-950/30`}
      />
      {showWordmark && (
        <span className="font-display font-bold tracking-tight text-lg text-slate-900 dark:text-white whitespace-nowrap">
          Social<span className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">X</span>
        </span>
      )}
    </span>
  );
};
