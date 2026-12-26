import type { FileKind } from "@/lib/types";

export function GoogleDriveLogo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 87.3 78" aria-hidden="true">
      <path
        d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z"
        fill="#0066da"
      />
      <path
        d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0 -1.2 4.5h27.5z"
        fill="#00ac47"
      />
      <path
        d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z"
        fill="#ea4335"
      />
      <path
        d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z"
        fill="#00832d"
      />
      <path
        d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z"
        fill="#2684fc"
      />
      <path
        d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z"
        fill="#ffba00"
      />
    </svg>
  );
}

export function OneDriveLogo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M14.5 8.2c.4-2.3 2.4-4 4.8-4 2.6 0 4.7 2.1 4.7 4.7 0 .3 0 .6-.1.9 1.8.5 3.1 2.1 3.1 4.1 0 2.4-1.9 4.3-4.3 4.3H8.2C5.3 18.2 3 15.9 3 13c0-2.6 1.9-4.8 4.4-5.2C8.2 5.6 10.2 4 12.6 4c1.1 0 2.1.3 2.9.9-.4.9-.7 2-.7 3.1 0 .1 0 .1-.3.2z"
        fill="#0364B8"
        transform="translate(-1.5 1)"
      />
      <path
        d="M9.2 10.1c.5-2.6 2.8-4.6 5.5-4.6 2.2 0 4.1 1.3 5 3.2.3-.1.7-.1 1-.1 2.3 0 4.2 1.9 4.2 4.2 0 2.3-1.9 4.2-4.2 4.2H8.6c-2.3 0-4.1-1.8-4.1-4.1 0-2.1 1.5-3.8 3.5-4.1.3-.3.7-.6 1.2-.7z"
        fill="#0078D4"
      />
      <path
        d="M7.4 12.2c.2-1.7 1.6-3 3.4-3 .3 0 .6 0 .9.1C12.4 7.8 14 6.8 15.8 6.8c2.5 0 4.6 1.8 5 4.2.2 0 .4-.1.6-.1 1.7 0 3.1 1.4 3.1 3.1s-1.4 3.1-3.1 3.1H8.2c-1.9 0-3.4-1.5-3.4-3.4 0-1.6 1.1-2.9 2.6-3.3z"
        fill="#1490DF"
      />
      <path
        d="M6.8 14.1c.1-1.3 1.2-2.3 2.5-2.3.2 0 .5 0 .7.1.5-1.3 1.8-2.2 3.2-2.2 1.8 0 3.3 1.3 3.6 3 .2-.1.4-.1.6-.1 1.2 0 2.2 1 2.2 2.2s-1 2.2-2.2 2.2H7.3c-1.4 0-2.5-1.1-2.5-2.5 0-1 .6-1.9 1.5-2.3.1-.1.3-.1.5-.1z"
        fill="#28A8EA"
      />
    </svg>
  );
}

export function PdfIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="4" y="2" width="20" height="28" rx="3" fill="#FFFFFF" stroke="#E5E7EB" />
      <path d="M18 2v7h6" fill="#F4F5F6" stroke="#E5E7EB" />
      <rect x="7" y="16" width="18" height="9" rx="2" fill="#F3F8A6" stroke="#D1D5DB" />
      <text
        x="16"
        y="22.6"
        textAnchor="middle"
        fontSize="6.2"
        fontWeight="400"
        fill="#111111"
        fontFamily="Inter, sans-serif"
      >
        PDF
      </text>
    </svg>
  );
}

export function ImageIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="3" y="5" width="26" height="22" rx="3" fill="#FFFFFF" stroke="#E5E7EB" />
      <circle cx="11" cy="13" r="2.4" fill="#F3F8A6" stroke="#111111" strokeWidth="1" />
      <path
        d="M6.5 23.5 13 16.8l4.2 4.3 3.1-3.2 5.2 5.6"
        fill="none"
        stroke="#111111"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SheetIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="4" y="3" width="24" height="26" rx="3" fill="#FFFFFF" stroke="#E5E7EB" />
      <rect x="4" y="3" width="24" height="6" rx="3" fill="#F3F8A6" />
      <path d="M4 9h24M12 9v20M20 9v20M4 16h24M4 22h24" stroke="#D1D5DB" />
    </svg>
  );
}

export function FileKindIcon({
  kind,
  size = 28,
}: {
  kind: FileKind;
  size?: number;
}) {
  if (kind === "image") return <ImageIcon size={size} />;
  if (kind === "spreadsheet") return <SheetIcon size={size} />;
  return <PdfIcon size={size} />;
}

export function CheckIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3 8.4l3.2 3.1L13 4.6"
        stroke="#111111"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
