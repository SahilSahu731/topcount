/** The black mark, or the white one for dark backgrounds. Browser tabs use the white one in app/icon.svg. */
export const Logo = ({ size, light = false }: { size: number; light?: boolean }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
    <path fill={light ? "#ffffff" : "var(--mark, #1d1a2b)"} d="M8 32h11a3 3 0 0 1 3 3v25H8a3 3 0 0 1-3-3V35a3 3 0 0 1 3-3zM28 21h8a3 3 0 0 1 3 3v36H25V24a3 3 0 0 1 3-3zM45 41h11a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H42V44a3 3 0 0 1 3-3z" />
    <circle cx="32" cy="10.5" r="7" fill="#f03a2e" />
  </svg>
);
