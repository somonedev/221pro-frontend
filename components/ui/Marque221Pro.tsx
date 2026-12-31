// Le signe de 221Pro, « la bulle 221 » : on appelle, un professionnel répond, au Sénégal (+221).
// Même dessin que app/icon.svg (l'icône de l'onglet) : modifier les deux ensemble.
export default function Marque221Pro({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={`shrink-0 ${className}`}>
      <rect width="100" height="100" rx="26" fill="#ffb224" />
      <path d="M50 13c23 0 40 15 40 35S73 83 50 83c-5 0-9-.7-13-2L17 89l8-18c-10-6-15-14-15-23 0-20 17-35 40-35Z" fill="#0b1630" />
      <path d="M35 35 50 23l15 12" fill="none" stroke="#ffb224" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24.1 68V63.7L31.3 56.3Q33.4 54.1 34.5 52.8Q35.6 51.5 36.1 50.6Q36.5 49.8 36.5 49Q36.5 47.5 35.5 46.6Q34.6 45.8 33.1 45.8Q31.6 45.8 30.5 46.6Q29.3 47.5 28.8 49.2L23.9 47.6Q24.4 45.5 25.7 44Q27.1 42.4 29.1 41.6Q31 40.7 33.1 40.7Q35.8 40.7 37.8 41.7Q39.8 42.6 40.9 44.3Q42 46 42 48.3Q42 49.7 41.5 51.1Q41 52.5 40 53.9Q39 55.3 37.4 57L31.2 63.3H42.3V68ZM44.1 68V63.7L51.3 56.3Q53.4 54.1 54.5 52.8Q55.6 51.5 56 50.6Q56.4 49.8 56.4 49Q56.4 47.5 55.5 46.6Q54.5 45.8 53.1 45.8Q51.6 45.8 50.5 46.6Q49.3 47.5 48.8 49.2L43.9 47.6Q44.3 45.5 45.7 44Q47.1 42.4 49 41.6Q51 40.7 53.1 40.7Q55.7 40.7 57.8 41.7Q59.8 42.6 60.9 44.3Q62 46 62 48.3Q62 49.7 61.5 51.1Q61 52.5 60 53.9Q58.9 55.3 57.3 57L51.2 63.3H62.3V68ZM68.6 68V45.9H63.4V41.2H74.2V68Z" fill="#ffffff" />
    </svg>
  );
}
