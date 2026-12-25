export function BalloonIcon({ color }: { color: string }) {
  return (
    <>
      <circle cx="50" cy="24" r="19" fill={color} />
      <ellipse cx="44" cy="16" rx="4" ry="2" fill="#fff9" transform="rotate(-35 44 16)" />
      <path d="M50 42l-4 7h8Z" fill="#203b4e" />
      <path d="M50 49c-8 5 8 7 0 13" stroke="#203b4e" stroke-width="1.5" fill="none" />
    </>
  );
}
