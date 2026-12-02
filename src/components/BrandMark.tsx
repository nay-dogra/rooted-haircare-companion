import React, { useState } from 'react';
import { Leaf } from 'lucide-react';

export function BotanicalLogoMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="16.5" stroke="#344E41" strokeWidth="1.2" strokeOpacity="0.22" fill="#F7F5EF" />
      <path
        d="M18 27.5V11"
        stroke="#344E41"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M18 19.2C13.5 19.2 11 15.8 11 11.8C15 11.8 18 14.3 18 19.2Z"
        stroke="#344E41"
        strokeWidth="1.35"
        strokeLinejoin="round"
        fill="#A3B18A"
        fillOpacity="0.35"
      />
      <path
        d="M18 15.6C22.5 15.6 25 12.2 25 8.2C21 8.2 18 10.7 18 15.6Z"
        stroke="#344E41"
        strokeWidth="1.35"
        strokeLinejoin="round"
        fill="#A3B18A"
        fillOpacity="0.52"
      />
      <path
        d="M14.2 27.5C15.6 25.3 17 24.8 18 24.8C19 24.8 20.4 25.3 21.8 27.5"
        stroke="#7A6A58"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BotanicalSprigAccent({ className = 'w-24 h-24' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20 104C42 80 64 56 96 18"
        stroke="#344E41"
        strokeWidth="1.2"
        strokeOpacity="0.22"
        strokeLinecap="round"
      />
      <path
        d="M44 78C36 69 36 58 43 52C50 58 51 69 44 78Z"
        stroke="#344E41"
        strokeWidth="1.1"
        strokeOpacity="0.24"
        fill="#A3B18A"
        fillOpacity="0.16"
      />
      <path
        d="M58 62C68 62 77 56 80 48C71 47 62 52 58 62Z"
        stroke="#344E41"
        strokeWidth="1.1"
        strokeOpacity="0.24"
        fill="#A3B18A"
        fillOpacity="0.18"
      />
      <path
        d="M72 46C65 37 66 27 72 21C79 27 79 37 72 46Z"
        stroke="#344E41"
        strokeWidth="1.1"
        strokeOpacity="0.22"
        fill="#A3B18A"
        fillOpacity="0.14"
      />
      <path
        d="M84 32C93 32 101 27 104 20C96 19 88 24 84 32Z"
        stroke="#344E41"
        strokeWidth="1.1"
        strokeOpacity="0.2"
        fill="#A3B18A"
        fillOpacity="0.14"
      />
    </svg>
  );
}

interface ProgressRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  trackColor?: string;
  progressColor?: string;
  label?: string;
}

export function ProgressRing({
  percentage,
  size = 64,
  strokeWidth = 5,
  trackColor = '#E9E3D5',
  progressColor = '#344E41',
  label,
}: ProgressRingProps) {
  const clamped = Math.min(100, Math.max(0, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={progressColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 400ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      {label !== undefined && (
        <span className="absolute text-xs font-semibold text-[#344E41] tabular-nums">
          {label}
        </span>
      )}
    </div>
  );
}

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Botanical Hair Care',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#E9E3D5] via-[#F7F5EF] to-[#A3B18A]/25 text-[#344E41] p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Leaf className="w-8 h-8 text-[#344E41]/60 mb-2" strokeWidth={1.5} />
        <span className="font-serif text-sm text-[#344E41]/80 text-center">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
