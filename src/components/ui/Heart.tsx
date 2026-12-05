type Props = { className?: string; style?: React.CSSProperties; outline?: boolean };

export function Heart({ className, style, outline }: Props) {
  return (
    <svg viewBox="-2 -2 36 33" className={className} style={style} aria-hidden="true">
      <path
        d="M16 28C5 20 1 14 1 8.5 1 4 4.4 1 8.4 1c3 0 5.7 1.7 7.6 4.6C17.9 2.7 20.6 1 23.6 1 27.6 1 31 4 31 8.5 31 14 27 20 16 28Z"
        fill="currentColor"
        stroke={outline ? "var(--ink)" : "none"}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
