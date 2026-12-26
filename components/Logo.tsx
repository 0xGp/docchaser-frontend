export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="62"
        height="62"
        rx="16"
        fill="#F3F8A6"
        stroke="#111111"
        strokeWidth="1.2"
      />
      <path
        d="M17 13.5h17.5L44 23v25.5a2 2 0 0 1-2 2H17a2 2 0 0 1-2-2V15.5a2 2 0 0 1 2-2z"
        fill="#FFFFFF"
        stroke="#111111"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M34.5 13.5V21a2 2 0 0 0 2 2H44"
        stroke="#111111"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M21.5 27.5h9M21.5 31.5h6"
        stroke="#111111"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M21.5 39.5h11"
        stroke="#111111"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M29.5 36l3.8 3.5-3.8 3.5"
        stroke="#111111"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M35.5 40.5l3.6 3.8 8-8.6"
        stroke="#111111"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BrandLockup({ size = 28 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <Logo size={size} />
      <span className="text-[18px] font-light tracking-[-0.02em] text-[#111111]">
        DocChaser
      </span>
    </div>
  );
}
