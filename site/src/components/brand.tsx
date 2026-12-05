import Link from "next/link";

/** The route-sign glyph: a green sign, a white route between two stops, the destination in yellow. */
export function SignGlyph() {
  return (
    <svg viewBox="0 0 30 30" aria-hidden focusable="false">
      <rect width="30" height="30" rx="6" fill="var(--sign)" />
      <rect x="2.5" y="2.5" width="25" height="25" rx="4" fill="none" stroke="#fff" strokeWidth="1.5" />
      <path d="M9.5 20.5 20.5 9.5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="9.5" cy="20.5" r="3" fill="#fff" />
      <circle cx="20.5" cy="9.5" r="3.2" fill="var(--sign-number)" />
    </svg>
  );
}

/** The wordmark: the glyph (header only) and "tracert" in the text face. */
export function Brand({ glyph = true }: { glyph?: boolean }) {
  return (
    <Link href="/" className="brand">
      {glyph && <SignGlyph />}
      tracert
    </Link>
  );
}
