// Le signe d'AllôPro, « la bulle Allô » : on appelle, un professionnel répond.
// Même dessin que app/icon.svg (l'icône de l'onglet) : modifier les deux ensemble.
export default function MarqueAlloPro({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={`shrink-0 ${className}`}>
      <rect width="100" height="100" rx="26" fill="#ffb224" />
      <path d="M50 14c21 0 37 14 37 33S71 80 50 80c-5 0-9-.7-13-2L17 87l8-18c-8-6-12-13-12-22 0-19 16-33 37-33Z" fill="#0b1630" />
      <circle cx="50" cy="57" r="14" fill="none" stroke="#ffffff" strokeWidth="9" />
      <path d="M33 37 50 23l17 14" fill="none" stroke="#ffb224" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
