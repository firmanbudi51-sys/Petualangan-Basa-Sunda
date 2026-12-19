import React, {useState} from 'react';
import {GAME_ASSETS} from '../data/assets';

interface SundaneseBrandMarkProps {
  className?: string;
}

export const SundaneseBrandMark: React.FC<SundaneseBrandMarkProps> = ({className = 'w-12 h-12'}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <rect
          x="10"
          y="10"
          width="44"
          height="44"
          rx="8"
          transform="rotate(45 32 32)"
          fill="#174530"
          stroke="#D4A024"
          strokeWidth="2.5"
        />
        <path
          d="M32 14C26 22 25 31 32 49C39 31 38 22 32 14Z"
          fill="#F5E6BF"
          fillOpacity="0.95"
        />
      </svg>
    );
  }

  return (
    <img
      src={GAME_ASSETS.gameLogo}
      alt="Logo game YU DIAJAR Petualangan Basa Sunda"
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`object-contain drop-shadow-md ${className}`}
    />
  );
};
