export function Heart({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 32 29" className={className} style={style} aria-hidden="true">
      <path d="M16 28C5 20 1 14 1 8.5 1 4 4.4 1 8.4 1c3 0 5.7 1.7 7.6 4.6C17.900 2.700 20.600 1 23.600 1 27.600 1 31 4 31 8.500 31 14 27 20 16 28Z" fill="currentColor" />
    </svg>
  );
}
