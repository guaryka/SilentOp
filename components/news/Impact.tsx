/** Coloured square plus the impact's name, in Forex Factory's colours. */
export function Impact({ level }: { level: string }) {
  return <span className={`impact impact-${level.toLowerCase()}`}>{level}</span>
}
