const paths = { out: 'M4 12 12 4M5.500 4H12v6.500', down: 'M8 3v10M3.500 8.500 8 13l4.500-4.500' }

export function Arrow({ to }: { to: keyof typeof paths }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d={paths[to]} />
    </svg>
  )
}
