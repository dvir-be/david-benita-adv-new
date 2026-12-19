import React from "react";

export function FirmLogo({ className = "brand-logo-svg" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <g>
        <rect width="512" height="512" rx="96" fill="#0F172A" />
        <rect
          x="24"
          y="24"
          width="464"
          height="464"
          rx="76"
          fill="none"
          stroke="#1D4ED8"
          strokeWidth="18"
        />
      </g>
      <g>
        <rect x="240" y="106" width="32" height="278" rx="16" fill="#FFFFFF" />
        <path d="M164 384 H348 L366 416 H146 Z" fill="#FFFFFF" />
        <line
          x1="120"
          y1="168"
          x2="392"
          y2="168"
          stroke="#93C5FD"
          strokeWidth="24"
          strokeLinecap="round"
        />
        <line
          x1="138"
          y1="176"
          x2="96"
          y2="278"
          stroke="#93C5FD"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <line
          x1="138"
          y1="176"
          x2="180"
          y2="278"
          stroke="#93C5FD"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M84 278 H192 C192 316 168 340 138 340 C108 340 84 316 84 278 Z"
          fill="#DBEAFE"
        />
        <line
          x1="374"
          y1="176"
          x2="332"
          y2="278"
          stroke="#93C5FD"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <line
          x1="374"
          y1="176"
          x2="416"
          y2="278"
          stroke="#93C5FD"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M320 278 H428 C428 316 404 340 374 340 C344 340 320 316 320 278 Z"
          fill="#DBEAFE"
        />
        <circle
          cx="256"
          cy="168"
          r="28"
          fill="#1D4ED8"
          stroke="#FFFFFF"
          strokeWidth="14"
        />
      </g>
    </svg>
  );
}
