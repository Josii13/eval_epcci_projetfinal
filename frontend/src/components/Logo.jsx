import logo from '../assets/logo.jpg';

/**
 * Logo EPCCI. `variant="mark"` affiche uniquement une pastille avec le logo,
 * `variant="full"` affiche le logo complet sur fond blanc.
 */
export default function Logo({ className = '', height = 40, rounded = true, white = false }) {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden ${rounded ? 'rounded-xl' : ''} ${white ? 'bg-white p-1.5' : ''} ${className}`}
      style={{ height }}
    >
      <img src={logo} alt="EPCCI" style={{ height: '100%', objectFit: 'contain' }} />
    </span>
  );
}
