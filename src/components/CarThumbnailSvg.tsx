import type { CarBodyStyle } from "@/types/car";

export function CarThumbnailSvg({
  bodyStyle,
  colorHex
}: {
  bodyStyle: CarBodyStyle;
  colorHex: string;
}) {
  return (
    <svg viewBox="0 0 320 140" width="320" height="140" role="img" aria-hidden="true">
      <ellipse cx="160" cy="122" rx="126" ry="7" fill="#000000" opacity="0.45" />
      {bodyStyle === "sports" && (
        <>
          <path d="M28 106 L48 80 L114 60 L196 60 L254 84 L294 92 L298 110 L28 110 Z" fill={colorHex} />
          <path d="M118 65 L188 65 L236 84 L102 84 Z" fill="#090f1d" opacity="0.88" />
        </>
      )}
      {bodyStyle === "suv" && (
        <>
          <path d="M26 106 L34 74 L74 50 L212 50 L264 76 L294 86 L296 110 L26 110 Z" fill={colorHex} />
          <path d="M78 56 L204 56 L244 76 L68 76 Z" fill="#090f1d" opacity="0.88" />
        </>
      )}
      {bodyStyle === "sedan" && (
        <>
          <path d="M24 106 L42 80 L98 56 L194 56 L250 80 L294 90 L296 110 L24 110 Z" fill={colorHex} />
          <path d="M104 62 L188 62 L232 80 L88 80 Z" fill="#090f1d" opacity="0.88" />
        </>
      )}
      <circle cx="84" cy="110" r="19" fill="#0f172a" stroke="#64748b" strokeWidth="4" />
      <circle cx="84" cy="110" r="8" fill="#cbd5e1" />
      <circle cx="242" cy="110" r="19" fill="#0f172a" stroke="#64748b" strokeWidth="4" />
      <circle cx="242" cy="110" r="8" fill="#cbd5e1" />
      <rect x="278" y="91" width="16" height="5" rx="2.5" fill="#bae6fd" />
      <rect x="28" y="92" width="12" height="5" rx="2.5" fill="#f87171" />
    </svg>
  );
}
