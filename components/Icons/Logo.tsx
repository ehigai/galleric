interface LogoProps {
  size?: number;
}

export default function Logo({ size = 22 }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 text-current select-none">
      <svg
        aria-hidden="true"
        fill="none"
        viewBox="0 0 26 26"
        width={size}
        height={size}
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="4"
          y="4"
          width="18"
          height="18"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.5"
          opacity="0.28"
          transform="rotate(-10 13 13)"
        />
        <rect
          x="4"
          y="4"
          width="18"
          height="18"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.5"
          opacity="0.55"
          transform="rotate(-5 13 13)"
        />
        <rect
          x="4"
          y="4"
          width="18"
          height="18"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <circle cx="10" cy="10" r="1.75" fill="currentColor" />
        <path
          d="M4.5 19L10 12.5L15 17"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12.5 16L16 12.5L21.5 18"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-sans text-[17px] font-medium leading-none tracking-[-0.01em]">
        Galleric
      </span>
    </span>
  );
}
