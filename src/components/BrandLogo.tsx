import React, { useState } from 'react';
import logoImg from '../assets/images/kaushalsetu_logo_1795893646494.jpg';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-8 h-8 rounded-lg',
  md: 'w-10 h-10 rounded-xl',
  lg: 'w-14 h-14 rounded-2xl',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', className = '' }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`${SIZE_CLASSES[size]} bg-[#0B2620] border border-[#23594D] overflow-hidden shrink-0 shadow-sm flex items-center justify-center ${className}`}
    >
      {!imgError ? (
        <img
          src={logoImg}
          alt="KaushalSetu AI Logo"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover scale-[1.3]"
        />
      ) : (
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full p-1.5"
          aria-hidden="true"
        >
          <path
            d="M6 28C10.5 16.5 23.5 15.5 29 28"
            stroke="#FBBF24"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M23 19C26 12 32 10 35 10C35 15 32 21 25 22"
            stroke="#34D399"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="31.5" cy="14.5" r="1.8" fill="#34D399" />
        </svg>
      )}
    </div>
  );
};
